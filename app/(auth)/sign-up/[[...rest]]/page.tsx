import { SignUp } from '@clerk/nextjs';

const Page = () => {
  return (
    <SignUp
      signInUrl='/sign-in'
      fallbackRedirectUrl='/welcome'
      forceRedirectUrl='/welcome'
    />
  );
};

export default Page;
