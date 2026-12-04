export = (target: Frame) => {
  const label = new Instance("TextLabel");
  label.Size = UDim2.fromOffset(240, 64);
  label.Text = "Hue test place";
  label.TextSize = 20;
  label.Parent = target;

  return () => label.Destroy();
};
