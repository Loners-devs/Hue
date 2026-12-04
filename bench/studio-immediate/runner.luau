-- Both libraries run synchronous, individual writes. No batch/transaction.
return function(Graph, vide, options)
    local samples = (options and options.samples) or 5
    local workloads = {
        {name="fanout", observers=500, sources=1, depth=0, writes=100},
        {name="fanout_coalesced", observers=500, sources=1, depth=0, writes=100, batched=true},
        {name="sparse", observers=500, sources=500, depth=0, writes=100},
        {name="chain_fanout", observers=50, sources=1, depth=20, writes=100},
    }
    local function trial(kind, w)
        local count, checksum = 0, 0
        local function observe(v) count += 1; checksum += v end
        local sources, set, dispose, batch = {}, nil, nil, nil
        local t0 = os.clock()
        if kind == "Hue" then
            local g = Graph.new()
            for i=1,w.sources do sources[i] = g:source(0) end
            local leaf = sources[1]
            for _=1,w.depth do
                leaf = g:computed({leaf}, function(v) return v[1] + 1 end)
            end
            for i=1,w.observers do
                local parent = if w.sources == 1 then leaf else sources[i]
                g:computed({parent}, function(v) return v[1] end, observe)
            end
            set = function(i, value) g:set(sources[i], value) end
            dispose = function() g:dispose() end
            batch = function(fn) g:transaction(fn) end
        else
            for i=1,w.sources do sources[i] = vide.source(0) end
            batch = vide.batch
            dispose = vide.root(function()
                local leaf = sources[1]
                for _=1,w.depth do
                    local parent = leaf
                    leaf = vide.derive(function() return parent() + 1 end)
                end
                for i=1,w.observers do
                    local parent = if w.sources == 1 then leaf else sources[i]
                    vide.effect(function() observe(parent()) end)
                end
            end)
            set = function(i, value) sources[i](value) end
        end
        local t1 = os.clock()
        assert(count == w.observers and checksum == w.observers*w.depth, kind .. ' initial mismatch')
        if w.batched then
            batch(function()
                for value=1,w.writes do set(1, value) end
                assert(count == w.observers, kind .. ' delivered during batch')
            end)
        else
            for value=1,w.writes do
                local beforeCount, beforeSum = count, checksum
                local index = (value - 1) % w.sources + 1
                set(index, value)
                local delivered = if w.sources == 1 then w.observers else 1
                assert(count-beforeCount == delivered and checksum-beforeSum == delivered*(value+w.depth), kind .. ' immediate delivery mismatch at write '..value)
            end
        end
        local t2 = os.clock()
        local deliveries = if w.sources == 1 then w.observers else 1
        local expectedCount = if w.batched then w.observers*2 else w.observers + deliveries*w.writes
        local expectedSum = if w.batched then w.observers*w.writes else w.observers*w.depth + deliveries*(w.writes*(w.writes+1)/2 + w.depth*w.writes)
        assert(count == expectedCount and checksum == expectedSum, kind .. ' final mismatch')
        dispose()
        local t3 = os.clock()
        if kind == 'Vide' then set(1, w.writes+1) else assert(not pcall(set, 1, w.writes+1), 'disposed Hue graph accepted write') end
        assert(count == expectedCount and checksum == expectedSum, kind .. ' delivered after dispose')
        return (t1-t0)*1000, (t2-t1)*1000, (t3-t2)*1000, count, checksum
    end
    print('workload,sample,implementation,setup_ms,updates_ms,dispose_ms,callbacks,checksum')
    for _, w in workloads do
        for sample=0,samples do
            -- Alternate order to reduce a systematic first/second bias.
            local kinds = if sample % 2 == 0 then {'Hue','Vide'} else {'Vide','Hue'}
            for _, kind in kinds do
                local a,b,c,n,sum = trial(kind,w)
                if sample > 0 then
                    print(string.format('%s,%d,%s,%.3f,%.3f,%.3f,%d,%d',w.name,sample,kind,a,b,c,n,sum))
                end
            end
        end
    end
    print('BENCHMARK PASS: immediate and coalesced counts, checksums, and disposal verified')
end
