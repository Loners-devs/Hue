let listener: ((dt: number) => void) | undefined;

export const RunService = {
    IsStudio() {
        return true;
    },
    Heartbeat: {
        Connect(callback: (dt: number) => void) {
            listener = callback;
        },
    },
};

export function advanceHeartbeat(dt = 1 / 60): void {
    assert(listener, "Spring did not connect to Heartbeat");
    listener(dt);
}
