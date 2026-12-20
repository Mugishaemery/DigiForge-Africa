export interface MissionProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  config: any;
  draftKey: string;
  disabled: boolean;
  submitLabel: string;
  onSubmit: (answer: unknown) => void;
}
