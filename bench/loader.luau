-- Load Roblox-style ModuleScript imports from disk, before any timed samples.
local fs = require("@lune/fs")
local luau = require("@lune/luau")
local task = require("@lune/task")
local cache = {}
local runtime = {}

local function relativePath(path, dependency)
    local parts = path:split("/")
    table.remove(parts)
    for _, part in dependency:split("/") do
        if part == ".." then
            table.remove(parts)
        elseif part ~= "." then
            table.insert(parts, part)
        end
    end
    return table.concat(parts, "/")
end

local function moduleRef(path)
    return setmetatable({ path = path }, {
        __index = function(_, key)
            if key == "Parent" then return moduleRef(path:match("^(.*)/")) end
            return moduleRef(path .. "/" .. key)
        end,
    })
end

local function loadModule(ref)
    local path = ref.path
    if cache[path] == nil then
        local file = if fs.isDir(path) then path .. "/init.luau" else path .. ".luau"
        cache[path] = luau.load(fs.readFile(file), {
            debugName = file,
            injectGlobals = true,
            environment = {
                script = ref,
                require = function(dependency)
                    if type(dependency) == "string" then
                        return loadModule(moduleRef(relativePath(path, dependency)))
                    end
                    return loadModule(dependency)
                end,
                task = task,
                _G = { [ref] = runtime },
            },
        })()
    end
    return cache[path]
end

function runtime.import(_, ref, ...)
    for _, child in { ... } do ref = ref[child] end
    return loadModule(ref)
end

-- Rotor emits plain metatable classes for Hue's Scope and Node.
function runtime.instanceof(value, class)
    return getmetatable(value) == class
end

return function(path) return loadModule(moduleRef(path)) end
