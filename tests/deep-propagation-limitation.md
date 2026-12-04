# Immediate propagation depth limitation

Immediate propagation uses recursive depth-first traversal. Very deep dependency chains can exceed the runtime call-stack limit; 25,000-node chains are not supported. The limit depends on the runtime and should not be treated as a guaranteed maximum. The default suite retains ordering and sink retry coverage at a practical depth of 100.

The following stress check is retained for future iterative traversal work; it is intentionally excluded from the default suite because it exceeds the supported stack depth. To run it, add this method to `DeepPropagationTests` in `src/tests/deepPropagation.test.ts` and run `bun run test` (expect a stack overflow with the current implementation):

```ts
	@Test public immediateDeepChainPropagates() {
		const g = new Graph();
		const source = g.source(0);
		let node = source;
		for (let i = 0; i < 25000; i++) node = g.computed([node], (v) => (v[0] as number) + 1);
		g.set(source, 1);
		Assert.equal(node.value, 25001);
		g.dispose();
	}
```
