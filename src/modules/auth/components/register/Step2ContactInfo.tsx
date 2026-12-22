import React from "react";
import axios from "axios";
import { Formik } from "formik";
import * as Yup from "yup";
import { useRegister } from "../../context/RegisterContext";
import Button from "@/src/components/ui/Button";
import Field from "@/src/components/ui/Field";
import { useSubmitLock } from "@/src/hooks/useSubmitLock";
import { registrationService } from "../../services/registrationService";
import Toast from "react-native-toast-message";
import {
  formatUzbekPhone,
  isCompleteUzbekPhone,
  normalizeUzbekPhone,
} from "../../utils/phone";
import { shouldContinueRegistrationAfterSmsError } from "../../utils/registrationSmsPolicy";
import AuthForm, { StepButtons } from "../AuthForm";

const Step2Schema = Yup.object().shape({
  phoneNumber: Yup.string()
    .test("uzbek-phone", "Telefon raqam formati: +998 90 123 45 67", (value) =>
      Boolean(value && isCompleteUzbekPhone(value)),
    )
    .required("Telefon raqam majburiy"),
  email: Yup.string()
    .email("Elektron pochta formati noto'g'ri")
    .notRequired()
    .nullable()
    .transform((value) => (value === "" ? null : value)),
});

const Step2ContactInfo: React.FC = () => {
  const { registerData, updateRegisterData, setOtpData, nextStep, prevStep } =
    useRegister();
  const { run, busy } = useSubmitLock();

  const handleNext = (values: { phoneNumber: string; email: string | null }) =>
    run(() => sendCode(values));

  const sendCode = async (values: {
    phoneNumber: string;
    email: string | null;
  }) => {
    const phoneNumber = normalizeUzbekPhone(values.phoneNumber);
    try {
      updateRegisterData({
        phoneNumber,
        email: values.email || "",
      });
      // A new code is on its way: the old one no longer counts.
      setOtpData({ code: "", phoneNumber: "" });
      await registrationService.sendSms(phoneNumber);

      nextStep();
      Toast.show({
        type: "success",
        text1: "SMS yuborildi!",
        text2: `${formatUzbekPhone(phoneNumber)} raqamiga tasdiqlash kodi yuborildi`,
      });
    } catch (error: unknown) {
      if (shouldContinueRegistrationAfterSmsError(error)) {
        const message = axios.isAxiosError(error)
          ? error.response?.data?.message
          : undefined;
        nextStep();
        Toast.show({
          type: "error",
          text1: "SMS yuborilgan",
          text2: message || "Tasdiqlash kodi avval yuborilgan",
        });
        return;
      }

      Toast.show({
        type: "error",
        text1: "Xatolik",
        text2: "SMS yuborishda xatolik yuz berdi",
      });
    }
  };

  return (
    <Formik
      initialValues={{
        phoneNumber: formatUzbekPhone(registerData.phoneNumber || "+998"),
        email: registerData.email || "",
      }}
      validationSchema={Step2Schema}
      onSubmit={handleNext}
    >
      {({
        handleChange,
        setFieldValue,
        handleBlur,
        handleSubmit,
        values,
        errors,
        touched,
        isValid,
      }) => (
        <AuthForm
          title="Aloqa ma’lumotlari"
          subtitle="Shu raqamga tasdiqlash kodini yuboramiz"
        >
          <Field
            label="Telefon raqam"
            icon="phone"
            placeholder="+998 90 123 45 67"
            keyboardType="phone-pad"
            autoComplete="tel"
            value={values.phoneNumber}
            onChangeText={(value) =>
              setFieldValue("phoneNumber", formatUzbekPhone(value))
            }
            onBlur={handleBlur("phoneNumber")}
            error={touched.phoneNumber && errors.phoneNumber}
            maxLength={17}
          />
          <Field
            label="Elektron pochta (shart emas)"
            icon="mail"
            placeholder="example@gmail.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            value={values.email}
            onChangeText={handleChange("email")}
            onBlur={handleBlur("email")}
            error={touched.email && errors.email}
          />
          <StepButtons>
            <Button
              title="Orqaga"
              variant="secondary"
              icon="chevronLeft"
              onPress={prevStep}
              disabled={busy}
              style={{ flex: 1 }}
            />
            <Button
              title="Kod yuborish"
              trailingIcon="arrowRight"
              onPress={() => handleSubmit()}
              loading={busy}
              disabled={!isValid || busy}
              style={{ flex: 1.5 }}
            />
          </StepButtons>
        </AuthForm>
      )}
    </Formik>
  );
};

export default Step2ContactInfo;
