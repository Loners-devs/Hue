_G.hueTestDatatypes = require("@lune/roblox")

_G.hueTestGame = {
	GetService = function(_, name)
		assert(name == "ReflectionService", "Unexpected renderer service: " .. name)
		return {
			GetClasses = function()
				return { { Name = "Frame" }, { Name = "TextButton" } }
			end,
		}
	end,
}

-- Match the Roblox-ts generator runtime in staged test chunks.
_G.hueTestGenerator = function(callback)
	local thread = coroutine.create(callback)
	return {
		next = function(...)
			if coroutine.status(thread) == "dead" then
				return { done = true }
			end
			local ok, value = coroutine.resume(thread, ...)
			if not ok then
				error(value, 2)
			end
			return { done = coroutine.status(thread) == "dead", value = value }
		end,
	}
end

-- Lunit's terminal Promise shim supplies awaitStatus but omits chaining.
local Promise = require("../../../../node_modules/@rbxts/lunit/scripts/promise")
local task = require("@lune/task")

if not Promise.andThen then
	function Promise:andThen(callback)
		return Promise.new(function(resolve, reject)
			task.spawn(function()
				local status, value = self:awaitStatus()
				if status ~= Promise.Status.Resolved then
					reject(value)
					return
				end

				local ok, result = pcall(callback, value)
				if ok then
					resolve(result)
				else
					reject(result)
				end
			end)
		end)
	end
end

require("../../../../node_modules/@rbxts/lunit/scripts/lunit")
