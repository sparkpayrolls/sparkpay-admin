export type Helpers = {
  setSubmitting(isSubmitting: boolean): void;
  reset(): void;
};

export type UseFormContextParams<T> = {
  initialValues: T;
  /** What reset goes back to, when that is not what the form opens with. */
  resetValues?: T;
  onSubmit(values: T, helpers: Helpers): unknown;
};

export type TransformCustomChangeHandlerValue<T> = (value: T) => unknown;
