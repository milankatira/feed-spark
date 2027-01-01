import { SignIn } from '@clerk/nextjs';

export const metadata = { title: 'Sign in | FeedSpark' };

const Page = () => {
  return (
    <SignIn
      signUpUrl='/sign-up'
      fallbackRedirectUrl='/welcome'
      forceRedirectUrl='/welcome'
    />
  );
};

export default Page;
