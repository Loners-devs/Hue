// Package
import Hue, { createContext, createSignal, useContext } from "@rbxts/hue";

const props = {
    price: createSignal(100),
};
const PropsContext = createContext(props);

function Count() {
    const props = useContext(PropsContext);

    const [price, setPrice] = props.price;

    return (
        <textButton
            BackgroundTransparency={1}
            AnchorPoint={new Vector2(0.5, 0.5)}
            Position={UDim2.fromScale(0.5, 0.5)}
            Size={UDim2.fromScale(1, 1)}
            Activated={() => setPrice((previous) => previous + 1)}
        >
            <textLabel
                BackgroundTransparency={1}
                AnchorPoint={new Vector2(0.5, 0.5)}
                Position={UDim2.fromScale(0.5, 0.5)}
                Size={UDim2.fromScale(1, 1)}
                Text={() => `Price: ${price()}`}
                TextScaled
            />
        </textButton>
    );
}

const controls = {
    visible: true,
};

const story = Hue.story({ controls }, ({ controls }) => {
    const [visible] = controls.visible;

    return (
        <PropsContext value={props}>
            {() => (
                <frame
                    Visible={visible}
                    BackgroundColor3={Color3.fromRGB(38, 45, 62)}
                    AnchorPoint={new Vector2(0.5, 0.5)}
                    Position={UDim2.fromScale(0.5, 0.5)}
                    Size={UDim2.fromOffset(240, 96)}
                >
                    <Count />
                </frame>
            )}
        </PropsContext>
    );
});

export = story;
