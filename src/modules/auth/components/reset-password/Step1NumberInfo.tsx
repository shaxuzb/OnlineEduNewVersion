import { alertService } from "@/src/components/alert/alertService";
import { Formik } from "formik";
import React, { useState } from "react";
import * as Yup from "yup";
import Button from "@/src/components/ui/Button";
import Field from "@/src/components/ui/Field";
import { useResetPassword } from "../../context/ResetPasswordContext";
import { passwordResetService } from "../../services/passwordResetService";
import {
  formatUzbekPhone,
  isCompleteUzbekPhone,
  normalizeUzbekPhone,
} from "../../utils/phone";
import { getApiMessage } from "@/src/services/api/apiError";
import { getCodeRequestError } from "../../utils/resetPasswordErrors";
import { isCodeAlreadySent } from "../../utils/codeRequestPolicy";
import AuthForm from "../AuthForm";

const Step2Schema = Yup.object().shape({
  phone: Yup.string()
    .test("uzbek-phone", "Telefon raqam formati: +998 90 123 45 67", (value) =>
      Boolean(value && isCompleteUzbekPhone(value)),
    )
    .required("Telefon raqam majburiy"),
});

const Step1NumberInfo: React.FC = () => {
  const {
    resetPasswordData,
    updateResetPasswordData,
    codeSentTo,
    setCodeSentTo,
    nextStep,
  } = useResetPassword();
  const [phoneError, setPhoneError] = useState<string>();

  const handleNext = async (values: { phone: string }) => {
    const phone = normalizeUzbekPhone(values.phone);
    setPhoneError(undefined);
    try {
      updateResetPasswordData({
        phone,
      });
      await passwordResetService.request(phone);
      setCodeSentTo(phone);
      nextStep();
      alertService.open({
        type: "success",
        title: "SMS yuborildi!",
        description: `${formatUzbekPhone(phone)} raqamiga tasdiqlash kodi yuborildi`,
        showCancel: false,
      });
    } catch (error: unknown) {
      if (isCodeAlreadySent(error, phone, codeSentTo)) {
        nextStep();
        alertService.open({
          type: "success",
          title: "SMS yuborilgan",
          description:
            getApiMessage(error) ?? "Tasdiqlash kodi avval yuborilgan",
          showCancel: false,
        });
        return;
      }
      setPhoneError(getCodeRequestError(error));
    }
  };

  return (
    <Formik
      initialValues={{
        phone: formatUzbekPhone(resetPasswordData.phone || "+998"),
      }}
      validationSchema={Step2Schema}
      onSubmit={handleNext}
    >
      {({
        setFieldValue,
        handleBlur,
        handleSubmit,
        values,
        errors,
        touched,
        isValid,
        isSubmitting,
      }) => (
        <AuthForm
          title="Parolni tiklash"
          subtitle="Ro‘yxatdan o‘tgan telefon raqamingizni kiriting"
        >
          <Field
            label="Telefon raqam"
            icon="phone"
            placeholder="+998 90 123 45 67"
            keyboardType="phone-pad"
            autoComplete="tel"
            value={values.phone}
            onChangeText={(value) => {
              setPhoneError(undefined);
              void setFieldValue("phone", formatUzbekPhone(value));
            }}
            onBlur={handleBlur("phone")}
            error={(touched.phone && errors.phone) || phoneError}
            maxLength={17}
            returnKeyType="done"
            onSubmitEditing={() => handleSubmit()}
          />
          <Button
            title="Keyingi"
            trailingIcon="arrowRight"
            onPress={() => handleSubmit()}
            loading={isSubmitting}
            disabled={!isValid || isSubmitting}
            style={{ marginTop: 4 }}
          />
        </AuthForm>
      )}
    </Formik>
  );
};

export default Step1NumberInfo;
