import { SignUp } from '@clerk/nextjs';

export const metadata = { title: 'Create an account | FeedSpark' };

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
