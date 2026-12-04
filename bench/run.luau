
-- Reactive fan-out microbenchmark.
-- Compares immediate and transactional Hue propagation.
local process = require("@lune/process")
local roblox = require("@lune/roblox")

-- React's package probes Roblox fast flags and the class registry.
local flags = {}

roblox.implementMethod("DataModel", "DefineFastFlag", function(_, n, v)
    flags[n] = v
end)

roblox.implementMethod("DataModel", "GetFastFlag", function(_, n)
    return flags[n] or false
end)

roblox.implementMethod("DataModel", "DefineFastInt", function(_, n, v)
    flags[n] = v
end)

roblox.implementMethod("DataModel", "GetFastInt", function(_, n)
    return flags[n] or 0
end)

roblox.implementMethod("ReflectionService", "GetClasses", function()
    return {{Name = "Frame"}}
end)

local shim = require("../node_modules/@rbxts/lunit/scripts/lune-shim")
assert(shim.loadProject(process.args[1]))

local Graph = shim("bench/out/reactive/graph").Graph

-- Load actual Vide implementation.
require("../node_modules/@rbxts/vide/src/flags").strict = false

local videSource = require("../node_modules/@rbxts/vide/src/source")
local videRoot = require("../node_modules/@rbxts/vide/src/root")
local videEffect = require("../node_modules/@rbxts/vide/src/effect")

local react = shim("node_modules/@rbxts/react/src")

local n = if process.args[2] then tonumber(process.args[2]) else 500
local updates = if process.args[3] then tonumber(process.args[3]) else 100
local samples = if process.args[4] then tonumber(process.args[4]) else 5

assert(
    n and updates and samples
        and n > 0 and n % 1 == 0
        and updates > 0 and updates % 1 == 0
        and samples > 0 and samples % 1 == 0,
    "expected positive integers: observers updates samples"
)

local function trial(kind)
    local count, checksum = 0, 0

    local function observe(value)
        count += 1
        checksum += value
    end

    local start = os.clock()

    local set, dispose
    local runUpdates

    if kind == "Hue" or kind == "Hue transactional" then
        local g = Graph.new()
        local source = g:source(0)

        for _ = 1, n do
            g:computed(
                {source},
                function(values)
                    return values[1]
                end,
                observe
            )
        end

        set = function(value)
            g:set(source, value)
        end

        if kind == "Hue transactional" then
            -- All writes are applied in one transaction.
            runUpdates = function()
                g:transaction(function()
                    for i = 1, updates do
                        g:set(source, i)
                    end
                end)
            end
        else
            -- Every write triggers immediate propagation.
            runUpdates = function()
                for i = 1, updates do
                    g:set(source, i)
                end
            end
        end

        dispose = function()
            g:dispose()
        end

    elseif kind == "Vide" then
        local source = videSource(0)

        set = source

        dispose = videRoot(function()
            for _ = 1, n do
                videEffect(function()
                    observe(source())
                end)
            end
        end)

    else
        local binding, update = react.createBinding(0)

        set = update

        local disconnects = {}

        for _ = 1, n do
            -- React does not notify new subscribers initially.
            observe(binding:getValue())

            table.insert(
                disconnects,
                react.__subscribeToBinding(
                    binding,
                    function(value)
                        observe(value)
                    end
                )
            )
        end

        dispose = function()
            for _, disconnect in disconnects do
                disconnect()
            end
        end
    end

    -- Vide and React use individual writes.
    if not runUpdates then
        runUpdates = function()
            for i = 1, updates do
                set(i)
            end
        end
    end

    local created = os.clock()

    runUpdates()

    local updated = os.clock()

    -- Transactional propagation intentionally delivers only
    -- the final value to each observer.
    local expectedCount
    local expectedChecksum

    if kind == "Hue transactional" then
        expectedCount = n * 2
        expectedChecksum = n * updates
    else
        expectedCount = n * (updates + 1)
        expectedChecksum = n * updates * (updates + 1) / 2
    end

    assert(
        count == expectedCount,
        `{kind} callback count {count} != {expectedCount}`
    )

    assert(
        checksum == expectedChecksum,
        `{kind} checksum mismatch: {checksum}`
    )

    dispose()

    local disposed = os.clock()

    -- Verify that disposed implementations no longer notify observers.
    if kind == "Hue" or kind == "Hue transactional" then
        assert(not pcall(set, updates + 1), "Hue accepted write after graph disposal")
    else
        set(updates + 1)
    end

    assert(
        count == expectedCount,
        `{kind} invoked observers after disposal`
    )

    return
        (created - start) * 1000,
        (updated - created) * 1000,
        (disposed - updated) * 1000,
        count,
        checksum
end

print(
    `Reactive fan-out: {n} observers, {updates} writes, {samples} measured samples (+1 warmup)`
)

print("sample,implementation,setup_ms,updates_ms,dispose_ms,callbacks,checksum")

local kinds = {
    "Hue",
    "Hue transactional",
    "Vide",
    "React binding",
}

-- Warmup: run every implementation once.
for _, kind in kinds do
    trial(kind)
end

-- Measured trials with rotated execution order.
for sample = 1, samples do
    for k = 0, #kinds - 1 do
        local kind = kinds[(sample + k - 1) % #kinds + 1]

        local a, b, c, count, checksum = trial(kind)

        print(
            string.format(
                "%d,%s,%.6f,%.6f,%.6f,%d,%.0f",
                sample,
                kind,
                a,
                b,
                c,
                count,
                checksum
            )
        )
    end
end


-- Multi-source aggregation benchmark.
-- Tests many sources feeding one shared computed node.

local function multiSourceTrial(transactional)
    local count = 0
    local checksum = 0
    local calculations = 0

    local function observe(value)
        count += 1
        checksum += value
    end

    local start = os.clock()

    local g = Graph.new()
    local sources = {}
    local parents = {}

    -- Create independent source nodes.
    for i = 1, n do
        local source = g:source(0)

        table.insert(sources, source)
        table.insert(parents, source)
    end

    -- All sources feed into one computed node.
    g:computed(
        parents,
        function(values)
            calculations += 1

            local sum = 0

            for _, value in values do
                sum += value
            end

            return sum
        end,
        observe
    )

    local created = os.clock()

    if transactional then
        -- Change every source in one transaction.
        g:transaction(function()
            for i = 1, n do
                g:set(sources[i], i)
            end
        end)
    else
        -- Change every source individually.
        for i = 1, n do
            g:set(sources[i], i)
        end
    end

    local updated = os.clock()

    -- Verify the expected calculations and notifications.
    local expectedCalculations
    local expectedCallbacks
    local expectedChecksum

    if transactional then
        expectedCalculations = 2
        expectedCallbacks = 2
        expectedChecksum = n * (n + 1) / 2
    else
        expectedCalculations = n + 1
        expectedCallbacks = n + 1
        expectedChecksum = n * (n + 1) * (n + 2) / 6
    end

    assert(
        calculations == expectedCalculations,
        `Calculation count {calculations} != {expectedCalculations}`
    )

    assert(
        count == expectedCallbacks,
        `Callback count {count} != {expectedCallbacks}`
    )

    assert(
        checksum == expectedChecksum,
        `Checksum {checksum} != {expectedChecksum}`
    )

    g:dispose()

    local disposed = os.clock()

    -- Verify disposal.
    local writeOk = pcall(function()
        g:set(sources[1], n + 1)
    end)

    assert(not writeOk, "Hue accepted write after disposal")
    assert(count == expectedCallbacks, "Observers ran after disposal")

    return
        (created - start) * 1000,
        (updated - created) * 1000,
        (disposed - updated) * 1000,
        calculations,
        count,
        checksum
end

print("")
print(`Multi-source aggregation: {n} sources, {n} writes, {samples} samples (+1 warmup)`)
print("sample,implementation,setup_ms,updates_ms,dispose_ms,calculations,callbacks,checksum")

local function runMultiSample(sample, transactional)
    local kind = if transactional then "Hue transactional" else "Hue immediate"

    local a, b, c, calculations, callbacks, checksum =
        multiSourceTrial(transactional)

    print(
        string.format(
            "%d,%s,%.6f,%.6f,%.6f,%d,%d,%.0f",
            sample,
            kind,
            a,
            b,
            c,
            calculations,
            callbacks,
            checksum
        )
    )
end

-- Warmup.
multiSourceTrial(false)
multiSourceTrial(true)

-- Alternate execution order to reduce measurement bias.
for sample = 1, samples do
    if sample % 2 == 1 then
        runMultiSample(sample, false)
        runMultiSample(sample, true)
    else
        runMultiSample(sample, true)
        runMultiSample(sample, false)
    end
end


-- Deep dependency chain benchmark.
-- Tests recursive immediate propagation versus batched evaluation.

local function deepChainTrial(transactional)
    local count = 0
    local checksum = 0
    local calculations = 0

    local function observe(value)
        count += 1
        checksum += value
    end

    local start = os.clock()

    local g = Graph.new()
    local source = g:source(0)
    local current = source

    local function calculate(values)
        calculations += 1
        return values[1] + 1
    end

    -- Construct a chain of n computed nodes.
    for i = 1, n do
        local sink = nil

        -- Only observe the final node.
        if i == n then
            sink = observe
        end

        current = g:computed(
            {current},
            calculate,
            sink
        )
    end

    local created = os.clock()

    -- Run updates and capture stack/propagation failures.
    local updateOk, updateError = pcall(function()
        if transactional then
            g:transaction(function()
                for i = 1, updates do
                    g:set(source, i)
                end
            end)
        else
            for i = 1, updates do
                g:set(source, i)
            end
        end
    end)

    local updated = os.clock()

    if updateOk then
        local expectedCalculations
        local expectedCallbacks
        local expectedChecksum

        if transactional then
            expectedCalculations = n * 2
            expectedCallbacks = 2
            expectedChecksum = 2 * n + updates
        else
            expectedCalculations = n * (updates + 1)
            expectedCallbacks = updates + 1
            expectedChecksum =
                n * (updates + 1)
                + updates * (updates + 1) / 2
        end

        assert(
            calculations == expectedCalculations,
            `Calculations {calculations} != {expectedCalculations}`
        )

        assert(
            count == expectedCallbacks,
            `Callbacks {count} != {expectedCallbacks}`
        )

        assert(
            checksum == expectedChecksum,
            `Checksum {checksum} != {expectedChecksum}`
        )

        assert(
            current.value == n + updates,
            `Final value {current.value} != {n + updates}`
        )
    end

    -- Always dispose, even when propagation fails.
    g:dispose()

    local disposed = os.clock()

    -- Verify that the disposed graph rejects writes.
    local writeOk = pcall(function()
        g:set(source, updates + 1)
    end)

    assert(not writeOk, "Hue accepted write after disposal")

    return
        (created - start) * 1000,
        (updated - created) * 1000,
        (disposed - updated) * 1000,
        calculations,
        count,
        checksum,
        updateOk,
        updateError
end

print("")
print(`Deep dependency chain: {n} nodes, {updates} writes, {samples} samples (+1 warmup)`)
print("sample,implementation,setup_ms,updates_ms,dispose_ms,calculations,callbacks,checksum,status")

local function runDeepSample(sample, transactional)
    local kind = if transactional then "Hue transactional" else "Hue immediate"

    local a, b, c, calculations, callbacks, checksum, ok, err =
        deepChainTrial(transactional)

    local status = if ok then "OK" else "FAILED"

    print(
        string.format(
            "%d,%s,%.6f,%.6f,%.6f,%d,%d,%.0f,%s",
            sample,
            kind,
            a,
            b,
            c,
            calculations,
            callbacks,
            checksum,
            status
        )
    )

    if not ok then
        print(`  Propagation error: {tostring(err)}`)
    end
end

-- Warmup.
deepChainTrial(false)
deepChainTrial(true)

-- Alternate execution order.
for sample = 1, samples do
    if sample % 2 == 1 then
        runDeepSample(sample, false)
        runDeepSample(sample, true)
    else
        runDeepSample(sample, true)
        runDeepSample(sample, false)
    end
end


-- Diamond convergence benchmark.
-- Tests repeated branch convergence and duplicate downstream updates.

local function diamondTrial(transactional)
    local calculations = 0
    local callbacks = 0
    local finalCallbacks = 0
    local finalChecksum = 0

    local targetFinal = updates * 5

    local function observe(value)
        callbacks += 1

        -- Count only final-value notifications.
        if value == targetFinal then
            finalCallbacks += 1
            finalChecksum += value
        end
    end

    local start = os.clock()

    local g = Graph.new()
    local source = g:source(0)
    local lastJoin = nil

    -- Construct independent diamond branches.
    for i = 1, n do
        local left = g:computed(
            {source},
            function(values)
                calculations += 1
                return values[1] * 2
            end
        )

        local right = g:computed(
            {source},
            function(values)
                calculations += 1
                return values[1] * 3
            end
        )

        local joined = g:computed(
            {left, right},
            function(values)
                calculations += 1
                return values[1] + values[2]
            end,
            observe
        )

        lastJoin = joined
    end

    local created = os.clock()

    -- Update immediately or in one transaction.
    if transactional then
        g:transaction(function()
            for i = 1, updates do
                g:set(source, i)
            end
        end)
    else
        for i = 1, updates do
            g:set(source, i)
        end
    end

    local updated = os.clock()

    -- Expected calculation counts.
    local expectedCalculations
    local expectedCallbacks

    if transactional then
        -- Initial calculation: 3 per diamond.
        -- Batched calculation: 3 per diamond.
        expectedCalculations = n * 6
        expectedCallbacks = n * 2
    else
        -- Initial calculation: 3 per diamond.
        -- Every write: 2 branch calculations + 2 join calculations.
        expectedCalculations = n * (3 + 4 * updates)
        expectedCallbacks = n * (1 + 2 * updates)
    end

    assert(
        calculations == expectedCalculations,
        `Calculations {calculations} != {expectedCalculations}`
    )

    assert(
        callbacks == expectedCallbacks,
        `Callbacks {callbacks} != {expectedCallbacks}`
    )

    assert(
        finalCallbacks == n,
        `Final callbacks {finalCallbacks} != {n}`
    )

    assert(
        finalChecksum == n * targetFinal,
        `Final checksum {finalChecksum} != {n * targetFinal}`
    )

    assert(
        lastJoin.value == targetFinal,
        `Final value {lastJoin.value} != {targetFinal}`
    )

    g:dispose()

    local disposed = os.clock()

    -- Verify disposal.
    local writeOk = pcall(function()
        g:set(source, updates + 1)
    end)

    assert(not writeOk, "Hue accepted write after disposal")
    assert(callbacks == expectedCallbacks, "Observers ran after disposal")

    return
        (created - start) * 1000,
        (updated - created) * 1000,
        (disposed - updated) * 1000,
        calculations,
        callbacks,
        finalCallbacks,
        finalChecksum
end

print("")
print(`Diamond convergence: {n} diamonds, {updates} writes, {samples} samples (+1 warmup)`)
print("sample,implementation,setup_ms,updates_ms,dispose_ms,calculations,callbacks,final_callbacks,final_checksum")

local function runDiamondSample(sample, transactional)
    local kind = if transactional then "Hue transactional" else "Hue immediate"

    local a, b, c, calculations, callbacks, finalCallbacks, checksum =
        diamondTrial(transactional)

    print(
        string.format(
            "%d,%s,%.6f,%.6f,%.6f,%d,%d,%d,%.0f",
            sample,
            kind,
            a,
            b,
            c,
            calculations,
            callbacks,
            finalCallbacks,
            checksum
        )
    )
end

-- Warmup.
diamondTrial(false)
diamondTrial(true)

-- Alternate execution order.
for sample = 1, samples do
    if sample % 2 == 1 then
        runDiamondSample(sample, false)
        runDiamondSample(sample, true)
    else
        runDiamondSample(sample, true)
        runDiamondSample(sample, false)
    end
end


-- Sparse invalidation benchmark.
-- Measures update cost when most graph nodes are unaffected.

local function sparseTrial(transactional)
    local calculations = 0
    local callbacks = 0
    local checksum = 0

    local function observe(value)
        callbacks += 1
        checksum += value
    end

    local start = os.clock()

    local g = Graph.new()
    local sources = {}

    -- Create many independent source/computed pairs.
    for i = 1, n do
        local source = g:source(0)
        table.insert(sources, source)

        g:computed(
            {source},
            function(values)
                calculations += 1
                return values[1]
            end,
            observe
        )
    end

    local created = os.clock()

    -- Only ONE source changes.
    if transactional then
        g:transaction(function()
            g:set(sources[1], 1)
        end)
    else
        g:set(sources[1], 1)
    end

    local updated = os.clock()

    -- Every computed node calculates once initially.
    -- Only one calculates again after the update.
    assert(
        calculations == n + 1,
        `Calculations {calculations} != {n + 1}`
    )

    assert(
        callbacks == n + 1,
        `Callbacks {callbacks} != {n + 1}`
    )

    assert(
        checksum == 1,
        `Checksum {checksum} != 1`
    )

    g:dispose()

    local disposed = os.clock()

    local writeOk = pcall(function()
        g:set(sources[1], 2)
    end)

    assert(not writeOk, "Hue accepted write after disposal")
    assert(callbacks == n + 1, "Observers ran after disposal")

    return
        (created - start) * 1000,
        (updated - created) * 1000,
        (disposed - updated) * 1000,
        calculations,
        callbacks
end

print("")
print(`Sparse invalidation: {n} independent nodes, 1 changed source, {samples} samples`)
print("sample,implementation,setup_ms,updates_ms,dispose_ms,calculations,callbacks")

local function runSparseSample(sample, transactional)
    local kind = if transactional then "Hue transactional" else "Hue immediate"

    local a, b, c, calculations, callbacks = sparseTrial(transactional)

    print(
        string.format(
            "%d,%s,%.6f,%.6f,%.6f,%d,%d",
            sample,
            kind,
            a,
            b,
            c,
            calculations,
            callbacks
        )
    )
end

-- Warmup.
sparseTrial(false)
sparseTrial(true)

for sample = 1, samples do
    if sample % 2 == 1 then
        runSparseSample(sample, false)
        runSparseSample(sample, true)
    else
        runSparseSample(sample, true)
        runSparseSample(sample, false)
    end
end
