local fs = require("@lune/fs")
local roblox = require("@lune/roblox")
local game = roblox.deserializePlace(fs.readFile("bench/studio-immediate/HueVideImmediate.rbxl"))
local rs = game:GetService("ReplicatedStorage")
for _,name in {"Graph","Jecs","Benchmark","Vide"} do assert(rs:FindFirstChild(name), name); print(name, rs[name].ClassName) end
for _,name in {"graph","flags","source","root","effect","derive","batch"} do assert(rs.Vide:FindFirstChild(name), name) end
assert(game:GetService("ServerScriptService"):FindFirstChild("RunBenchmark"))
print("PLACE STRUCTURE PASS")
