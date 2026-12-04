-- Lune has no ReflectionService; keep real Roblox instances for lifecycle tests.
local g = _G.__lunitGlobals
local realGame = g.game
local realInstance = g.Instance
local created = {}
g.game = {
    GetService = function(_, name)
        if name ~= "ReflectionService" then return realGame:GetService(name) end
        return { GetClasses = function() return { { Name = "Frame" } } end }
    end,
}
g.Instance = {
    new = function(name, ...)
        local instance = realInstance.new(name, ...)
        table.insert(created, instance)
        return instance
    end,
}
_G.rendererInstances = created
