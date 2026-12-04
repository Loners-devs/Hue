local rs = game:GetService('ReplicatedStorage')
local graphModule = rs:WaitForChild('Graph')
-- Rotor package output expects the roblox-ts runtime at _G[script]. This
-- graph uses only import/getModule; provide exactly those two operations.
_G[graphModule] = {
    getModule = function(_, scope, name)
        assert(scope == '@rbxts' and name == 'jecs')
        return {src = {jecs = rs:WaitForChild('Jecs')}}
    end,
    import = function(_, module, ...)
        local target = module
        for _, child in {...} do target = target:WaitForChild(child) end
        return require(target)
    end,
}
local Graph = require(graphModule).Graph
local folder = rs:WaitForChild('Vide')
require(folder.flags).strict = false
local vide = {source=require(folder.source), root=require(folder.root), effect=require(folder.effect), derive=require(folder.derive), batch=require(folder.batch)}
require(rs.Benchmark)(Graph, vide)
