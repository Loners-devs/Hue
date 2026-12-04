local shim = require("../../node_modules/@rbxts/lunit/scripts/lune-shim")
assert(shim.loadProject("bench/project.json"))
local Graph = shim("bench/out/reactive/graph").Graph
local root = "../../node_modules/@rbxts/vide/src/"
require(root.."flags").strict = false
local vide = {source=require(root.."source"), root=require(root.."root"), effect=require(root.."effect"), derive=require(root.."derive"), batch=require(root.."batch")}
require("./runner")(Graph, vide, {samples=1})
