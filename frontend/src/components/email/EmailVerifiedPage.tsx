import { BACKEND_BASE_URL } from "@/lib/constants";
import { fetchData } from "@/lib/utils";
import { ArrowRight, Check, Mail } from "lucide-react";
import React, { useEffect, useState } from "react";
import {
  useNavigate,
  useNavigation,
  useParams,
  useSearchParams,
} from "react-router-dom";
import AppIcon from "@/assets/app-icon-v2.svg";
import { toast } from "../ui/toast";
import { Spinner } from "../ui/spinner";

export const EmailVerifiedPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const email = searchParams.get("email");
  console.log(token);
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [verificationSuccess, setVerificationSuccess] = useState<
    "pending" | "success" | "failed"
  >("pending");
  const navigate = useNavigate();
  useEffect(() => {
    async function verifyToken() {
      setVerifying(true);
      try {
        const response = await fetchData(
          `/api/auth/email/verify?token=${token}`,
          "POST",
        );
        if (response.ok) {
          setVerified(true);
        } else {
          //Failed to verify
          setVerified(false);
          console.log(await response.json());
          toast.add({
            type: "error",
            description: "Your token has expired",
            title: "Verification failed",
          });
          setVerificationSuccess("failed");
        }
      } catch (error) {
      } finally {
        setVerifying(false);
      }
    }
    verifyToken();
  }, []);

  const requestVerification = async () => {
    try {
      const response = await fetchData(
        `/api/auth/email/verification?email=${email}`,
        "POST",
      );
    } catch (_) {}
  };

  return (
    <section className="flex flex-col p-4 font-geist">
      <div className="flex flex-row justify-between">
        <div className="flex flex-row gap-2">
          <img className="size-6" alt="app icon" src={AppIcon} />
          <span className="font-bold">isaiah118</span>
        </div>
        <button
          className="text-xl text-black"
          onClick={() => {
            navigate("/login");
          }}
        >
          Sign in
        </button>
      </div>
      <div className="flex flex-col text-left mx-auto mt-10 w-[50%]">
        <div className="flex flex-row gap-2 mb-4">
          {verificationSuccess === "pending" && <Spinner className="size-6" />}
          {verified && <Check className="size-6 mb-2" />}
          <span className="text-xl">
            {verificationSuccess === "pending"
              ? "Verifying your account..."
              : verificationSuccess === "success"
                ? "Account verified"
                : "Account not verified"}
          </span>
        </div>
        <span>
          Your email address{" "}
          <span className="inline-block font-geist-mono p-0.5 align-baseline border border-gray-400">
            {email}
          </span>{" "}
          has been confirmed. Your isaiah118 account is now active and ready for
          study
        </span>
        {/* verification failed and a new verification process is followed */}
        {verificationSuccess == "failed" && (
          <button
            className="flex flex-row justify-between p-2 rounded-sm w-full bg-black text-white mt-2"
            onClick={requestVerification}
          >
            <span>Send email verification</span>
            <Mail />
          </button>
        )}
        {/* The email is succesfully verified*/}
        {verified && (
          <button
            className="flex flex-row justify-between p-2 rounded-sm w-full bg-black text-white mt-2"
            onClick={() => {
              navigate("/login");
            }}
          >
            <span>Continue to sign in</span>
            <ArrowRight />
          </button>
        )}
      </div>
    </section>
  );
};

export default EmailVerifiedPage;
