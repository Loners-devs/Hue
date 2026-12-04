// Packages
import { Assert, Test } from "@rbxts/lunit";

// Internal
import Hue, { createMemo, createSignal } from "./";

class createTests {
    @Test
    public updateFrameToSignal() {
        const [position, setPosition] = createSignal(UDim2.fromScale(0.5, 0.5));

        Hue.root(() => {
            const frame = Hue.create("frame")({
                Position: position,
            });

            Assert.equal(frame.Position, UDim2.fromScale(0.5, 0.5));

            setPosition(UDim2.fromScale(0.1, 0.1));
            Hue.flush();

            Assert.equal(frame.Position, UDim2.fromScale(0.1, 0.1));
        });
    }
    @Test
    public updateFrameToMemo() {
        const [visible, setVisible] = createSignal(true);

        Hue.root(() => {
            const position = createMemo(() => (visible() ? UDim2.fromScale(0.5, 0.5) : UDim2.fromScale(0.1, 0.1)));

            const frame = Hue.create("frame")({
                Position: position,
            });

            Assert.equal(frame.Position, UDim2.fromScale(0.5, 0.5));

            setVisible(false);
            Hue.flush();

            Assert.equal(frame.Position, UDim2.fromScale(0.1, 0.1));
        });
    }
}

export = createTests;
