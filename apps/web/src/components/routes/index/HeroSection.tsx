import { Button } from "@/components/ui/button";
import { Show, SignInButton } from "@clerk/tanstack-react-start";
import { useRouter } from "@tanstack/react-router";

const HeroSection = () => {
  const router = useRouter();

  return (
    <div className="flex flex-col items-center border-[1px] border-border w-full max-w-256 py-64">
      <h1 className="text-4xl italic font-black">PRAXIS</h1>
      <p className="text-muted-foreground italic">Training Calendar</p>

      <Show when="signed-out">
        <SignInButton mode="redirect" forceRedirectUrl="/home">
          <Button className="mt-8">Get Started &rarr;</Button>
        </SignInButton>
      </Show>

      <Show when="signed-in">
        <Button className="mt-8" onClick={() => router.navigate({ to: "/home" })}>
          Go To Dashboard &rarr;
        </Button>
      </Show>
    </div>
  );
};

export default HeroSection;
