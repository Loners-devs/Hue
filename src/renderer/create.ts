// Renderer
import apply from "./apply";

export default function create<T extends Hue.Instance.Tag>(tag: T) {
    const value = tag as string;
    const name = `${value.sub(1, 1).upper()}${value.sub(2)}` as Hue.Instance.ClassByTag[T];

    return (properties: Hue.Instance.ParentProps<Hue.Instance.ClassByTag[T]>) => {
        const instance = new Instance(name);
        apply(instance, properties);

        return instance;
    };
}
