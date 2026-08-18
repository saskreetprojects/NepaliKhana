type AuthAlertProps = {
  type: "error" | "success" | "info";
  message: string;
};

export function AuthAlert({ type, message }: AuthAlertProps) {
  return (
    <p className={`np-auth-alert np-auth-alert--${type}`} role="alert">
      {message}
    </p>
  );
}
