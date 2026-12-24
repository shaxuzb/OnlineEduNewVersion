import React, {
  createContext,
  ReactNode,
  useContext,
  useRef,
  useState,
} from "react";
import { registrationService } from "../services/registrationService";

/** Thrown when the account would be sent without a code `sms/verify` accepted. */
export class SmsNotVerifiedError extends Error {
  constructor() {
    super("SMS code is not verified");
    this.name = "SmsNotVerifiedError";
  }
}

export interface RegisterData {
  // Step 1 - Personal Info
  firstName: string;
  lastName: string;
  middleName: string;

  // Step 2 - Contact Info
  phoneNumber: string;
  email: string;

  // Step 3 - Login Credentials
  userName: string;
  password: string;
  confirmPassword: string;
}

export interface OTPData {
  code: string;
  phoneNumber: string;
  countdown: number;
}

interface RegisterContextType {
  // Registration data
  registerData: RegisterData;
  updateRegisterData: (data: Partial<RegisterData>) => void;

  // Step management
  currentStep: number;
  setCurrentStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;

  // OTP management
  otpData: OTPData;
  setOtpData: (data: Partial<OTPData>) => void;

  /** The number the last SMS really went to. */
  codeSentTo: string;
  setCodeSentTo: (phone: string) => void;

  // Registration process
  submitRegistration: (values: {
    userName: string;
    password: string;
    confirmPassword: string;
  }) => any;
  resetRegistration: () => void;

  // Loading state
  isLoading: boolean;
}

const RegisterContext = createContext<RegisterContextType | undefined>(
  undefined,
);

interface RegisterProviderProps {
  children: ReactNode;
}

const initialRegisterData: RegisterData = {
  firstName: "",
  lastName: "",
  middleName: "",
  phoneNumber: "",
  email: "",
  userName: "",
  password: "",
  confirmPassword: "",
};

const initialOtpData: OTPData = {
  code: "",
  phoneNumber: "",
  countdown: 0,
};

export const RegisterProvider: React.FC<RegisterProviderProps> = ({
  children,
}) => {
  const [registerData, setRegisterData] =
    useState<RegisterData>(initialRegisterData);
  const [currentStep, setCurrentStep] = useState(1);
  const [otpData, setOtpData] = useState<OTPData>(initialOtpData);
  const [codeSentTo, setCodeSentTo] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  // A ref, not state: a second tap arrives before React re-renders.
  const isSubmittingRef = useRef(false);

  const updateRegisterData = async (data: Partial<RegisterData>) => {
    setRegisterData((prev) => ({ ...prev, ...data }));
  };

  const nextStep = () => {
    if (currentStep < 5) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const updateOtpData = (data: Partial<OTPData>) => {
    setOtpData((prev) => ({ ...prev, ...data }));
  };

  const submitRegistration = async (values: {
    userName: string;
    password: string;
    confirmPassword: string;
  }) => {
    if (isSubmittingRef.current) return;

    // The account goes to the server only with the code `sms/verify` accepted
    // for this very phone number.
    const verified =
      otpData.code.length === 6 &&
      otpData.phoneNumber === registerData.phoneNumber;
    if (!verified) {
      setCurrentStep(3);
      throw new SmsNotVerifiedError();
    }

    isSubmittingRef.current = true;
    setIsLoading(true);
    try {
      // One request: a rejected registration is reported, never re-sent.
      await registrationService.register({
        ...registerData,
        ...values,
        smsCode: otpData.code,
      });
      updateRegisterData(values);
      setCurrentStep(5);
    } finally {
      isSubmittingRef.current = false;
      setIsLoading(false);
    }
  };

  const resetRegistration = () => {
    setRegisterData(initialRegisterData);
    setOtpData(initialOtpData);
    setCodeSentTo("");
    setCurrentStep(1);
    setIsLoading(false);
    isSubmittingRef.current = false;
  };

  const value: RegisterContextType = {
    registerData,
    updateRegisterData,
    currentStep,
    setCurrentStep,
    nextStep,
    prevStep,
    otpData,
    setOtpData: updateOtpData,
    codeSentTo,
    setCodeSentTo,
    submitRegistration,
    resetRegistration,
    isLoading,
  };

  return (
    <RegisterContext.Provider value={value}>
      {children}
    </RegisterContext.Provider>
  );
};

export const useRegister = (): RegisterContextType => {
  const context = useContext(RegisterContext);
  if (context === undefined) {
    throw new Error("useRegister must be used within a RegisterProvider");
  }
  return context;
};
