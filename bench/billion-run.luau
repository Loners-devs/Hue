-- Reactive fan-out microbenchmark. See README for scope and limitations.
local process = require("@lune/process")
local roblox = require("@lune/roblox")
-- React's package probes Roblox fast flags and the class registry while loading.
local flags = {}
roblox.implementMethod("DataModel", "DefineFastFlag", function(_, n, v) flags[n] = v end)
roblox.implementMethod("DataModel", "GetFastFlag", function(_, n) return flags[n] or false end)
roblox.implementMethod("DataModel", "DefineFastInt", function(_, n, v) flags[n] = v end)
roblox.implementMethod("DataModel", "GetFastInt", function(_, n) return flags[n] or 0 end)
roblox.implementMethod("ReflectionService", "GetClasses", function() return {{Name = "Frame"}} end)
local shim = require("../node_modules/@rbxts/lunit/scripts/lune-shim")
assert(shim.loadProject(process.args[1]))
local Graph = shim("bench/out/reactive/graph").Graph
-- The npm package omits its non-Roblox mock, so load the exact core modules.
require("../node_modules/@rbxts/vide/src/flags").strict = false -- production single-evaluation mode
local videSource = require("../node_modules/@rbxts/vide/src/source")
local videRoot = require("../node_modules/@rbxts/vide/src/root")
local videEffect = require("../node_modules/@rbxts/vide/src/effect")
local react = shim("node_modules/@rbxts/react/src")
local n = if process.args[2] then tonumber(process.args[2]) else 500
local updates = if process.args[3] then tonumber(process.args[3]) else 100
local samples = if process.args[4] then tonumber(process.args[4]) else 5
assert(n and updates and samples and n > 0 and n % 1 == 0 and updates > 0 and updates % 1 == 0 and samples > 0 and samples % 1 == 0, "expected positive integers: observers updates samples")

local function trial(kind)
    local count, checksum = 0, 0
    local function observe(value) count += 1; checksum += value end
    local start = os.clock()
    local set, dispose
    if kind == "Hue" then
        local g = Graph.new()
        local source = g:source(0)
        for _ = 1, n do g:computed({source}, function(values) return values[1] end, observe) end
        set = function(value) g:set(source, value) end
        dispose = function() g:dispose() end
    elseif kind == "Vide" then
        local source = videSource(0)
        set = source
        dispose = videRoot(function()
            for _ = 1, n do videEffect(function() observe(source()) end) end
        end)
    else
        local binding, update = react.createBinding(0)
        set = update
        local disconnects = {}
        for _ = 1, n do
            -- React does not call a new binding subscriber with the initial value.
            observe(binding:getValue())
            table.insert(disconnects, react.__subscribeToBinding(binding, function(value) observe(value) end))
        end
        dispose = function() for _, disconnect in disconnects do disconnect() end end
    end
    local created = os.clock()
    for i = 1, updates do
        set(i)
    end
    local updated = os.clock()
    assert(count == n * (updates + 1), `{kind} callback count {count} != {n * (updates + 1)}`)
    assert(checksum == n * updates * (updates + 1) / 2, `{kind} checksum mismatch: {checksum}`)
    dispose()
    local disposed = os.clock()
    if kind == "Hue" then
        assert(not pcall(set, updates + 1), "Hue accepted write after graph disposal")
    else
        set(updates + 1)
    end
    assert(count == n * (updates + 1), `{kind} invoked observers after disposal`)
    return (created-start)*1000, (updated-created)*1000, (disposed-updated)*1000, count, checksum
end

print(`Reactive fan-out: {n} observers, {updates} writes, {samples} measured samples (no warmup)`)
print("sample,implementation,setup_ms,updates_ms,dispose_ms,callbacks,checksum")
local kinds = {"Hue", "Vide", "React binding"}
-- Warmup intentionally omitted for billion-callback run.
for sample = 1, samples do
    for k = 0, #kinds - 1 do
        local kind = kinds[(sample + k - 1) % #kinds + 1]
        local a,b,c,count,checksum = trial(kind)
        print(string.format("%d,%s,%.6f,%.6f,%.6f,%d,%.0f", sample, kind, a,b,c,count,checksum))
    end
end
