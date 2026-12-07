local task = require("@lune/task")
local loadModule = require("./loader")
local hueSignal = loadModule("out/nodes/createSignal").default
local hueMemo = loadModule("out/nodes/createMemo").default
local hueRoot = loadModule("out/render/root").default
local graph = loadModule("out/graph").default
local videFlags = require("./Packages/_Index/centau_vide@0.4.0/vide/src/flags")
videFlags.strict = false -- Production mode evaluates each derivation once.
local Vide = {
    root = require("./Packages/_Index/centau_vide@0.4.0/vide/src/root"),
    source = require("./Packages/_Index/centau_vide@0.4.0/vide/src/source"),
    derive = require("./Packages/_Index/centau_vide@0.4.0/vide/src/derive"),
}
local fusionPath = "bench/Packages/_Index/elttob_fusion@0.3.0/fusion/src/"
local Fusion = {
    scoped = loadModule(fusionPath .. "Memory/scoped"),
    doCleanup = loadModule(fusionPath .. "Memory/doCleanup"),
    Value = loadModule(fusionPath .. "State/Value"),
    Computed = loadModule(fusionPath .. "State/Computed"),
    peek = loadModule(fusionPath .. "State/peek"),
}
local fluidPath = "bench/Packages/_Index/ffrostfall_fluid@0.7.0-rc.7/fluid/src/reactive/"
local Fluid = {
    root = loadModule(fluidPath .. "root"),
    source = loadModule(fluidPath .. "source"),
    derive = loadModule(fluidPath .. "derive"),
}

-- All fixtures expose one write and one read of the terminal value.
local fixtures = {
    { "Hue", function(depth)
        local read, write = hueSignal(0)
        local roots = {}
        for _ = 1, depth do
            local previous = read
            table.insert(roots, hueRoot(function()
                read = hueMemo(function() return previous() + 1 end)
            end))
        end
        local function dispose()
            for index = #roots, 1, -1 do roots[index]() end
        end
        return function(value)
            write(value)
            graph:flush()
        end, read, dispose
    end },
    { "Vide", function(depth)
        local read, write
        local dispose = Vide.root(function()
            write = Vide.source(0)
            read = write
            for _ = 1, depth do
                local previous = read
                read = Vide.derive(function() return previous() + 1 end)
            end
        end)
        return write, read, dispose
    end },
    { "Fusion", function(depth)
        local scope = Fusion.scoped(Fusion)
        local source = scope:Value(0)
        local terminal = source
        for _ = 1, depth do
            local previous = terminal
            terminal = scope:Computed(function(use) return use(previous) + 1 end)
        end
        return function(value) source:set(value) end,
            function() return Fusion.peek(terminal) end,
            function() Fusion.doCleanup(scope) end
    end },
    { "Fluid", function(depth)
        local source = Fluid.source(0)
        local read = source
        local dispose = Fluid.root(function()
            for _ = 1, depth do
                local previous = read
                read = Fluid.derive(function() return previous() + 1 end)
            end
        end)
        return source, read, dispose
    end },
}

local iterations = 256
local samples = 9
local function measure(fixture, depth)
    local write, read, dispose = fixture[2](depth)
    assert(read() == depth, fixture[1] .. " returned the wrong initial value")
    local checksum = 0
    local start = os.clock()
    for value = 1, iterations do
        write(value)
        checksum += read()
    end
    local elapsed = os.clock() - start
    dispose()
    task.wait() -- Drain deferred work between samples, outside the timed region.
    local expected = iterations * (iterations + 1) / 2 + depth * iterations
    assert(checksum == expected, fixture[1] .. " returned an incorrect checksum at depth " .. depth)
    return elapsed * 1e6 / iterations
end

print("Reactive update + read (median time, lower is faster)")
for _, depth in { 0, 1, 8 } do
    local results = {}
    for index in fixtures do
        results[index] = {}
    end
    for round = 0, samples do
        for offset = 0, #fixtures - 1 do
            local index = (offset + round) % #fixtures + 1
            local duration = measure(fixtures[index], depth)
            if round > 0 then table.insert(results[index], duration) end
        end
    end
    local ranking = {}
    for index, values in results do
        table.sort(values)
        table.insert(ranking, { name = fixtures[index][1], time = values[math.ceil(samples / 2)] })
    end
    table.sort(ranking, function(a, b) return a.time < b.time end)

    local workload = if depth == 0 then "Source only" else string.format("%d derived %s", depth, if depth == 1 then "value" else "values")
    print("\n" .. workload)
    print("  Rank  Library   us/update   Relative time")
    for rank, row in ranking do
        local relative = if row.time == ranking[1].time then "fastest" else string.format("%.1fx", row.time / ranking[1].time)
        print(string.format("  %4d  %-7s  %9.3f   %s", rank, row.name, row.time, relative))
    end
end
