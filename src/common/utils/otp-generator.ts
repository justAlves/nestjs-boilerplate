export const generateOTP = (length: number = 6) => {
  const otp = Math.floor(
    10 ** (length - 1) + Math.random() * 9 * 10 ** (length - 1),
  );
  return otp.toString();
};
