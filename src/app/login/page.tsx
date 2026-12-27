import { demoAccounts } from "@/lib/demo-users";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return <LoginForm accounts={demoAccounts()} />;
}
