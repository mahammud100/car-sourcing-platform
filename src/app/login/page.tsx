import { demoLoginHints } from "@/lib/demo-users";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  const hints = demoLoginHints();
  const owner = hints.find((hint) => hint.role === "owner") ?? hints[0];
  return (
    <LoginForm
      defaultEmail={owner.email}
      defaultPassword={owner.password}
      hints={hints}
    />
  );
}
