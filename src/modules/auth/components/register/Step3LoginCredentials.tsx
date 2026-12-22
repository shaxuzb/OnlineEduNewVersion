import { Formik } from "formik";
import React, { useRef } from "react";
import { TextInput } from "react-native";
import Toast from "react-native-toast-message";
import * as Yup from "yup";
import Button from "@/src/components/ui/Button";
import Field from "@/src/components/ui/Field";
import { getApiMessage, getApiStatus } from "@/src/services/api/apiError";
import {
  SmsNotVerifiedError,
  useRegister,
} from "../../context/RegisterContext";
import AuthForm, { StepButtons } from "../AuthForm";

const Step3Schema = Yup.object().shape({
  userName: Yup.string()
    .min(3, "Login kamida 3 ta belgidan iborat bo'lishi kerak")
    .max(20, "Login 20 ta belgidan oshmasligi kerak")
    .matches(
      /^[a-zA-Z0-9_]+$/,
      "Login faqat harflar, raqamlar va _ belgilaridan iborat bo'lishi kerak",
    )
    .required("Login majburiy"),
  password: Yup.string()
    .min(5, "Parol kamida 5 ta belgidan iborat bo'lishi kerak")
    // .matches(/[A-Z]/, 'Parol kamida bitta katta harf bo\'lishi kerak')
    // .matches(/[a-z]/, 'Parol kamida bitta kichik harf bo\'lishi kerak')
    // .matches(/[0-9]/, 'Parol kamida bitta raqam bo\'lishi kerak')
    .required("Parol majburiy"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Parollar bir xil emas")
    .required("Parolni takrorlash majburiy"),
});

interface Step3LoginCredentialsProps {
  onClose: () => void;
}

const Step3LoginCredentials: React.FC<Step3LoginCredentialsProps> = ({
  onClose,
}) => {
  const { registerData, prevStep, submitRegistration, isLoading } =
    useRegister();
  const passwordRef = useRef<TextInput>(null);
  const confirmRef = useRef<TextInput>(null);

  const handleSubmit = async (values: {
    userName: string;
    password: string;
    confirmPassword: string;
  }) => {
    // Sent once; on an error the user reads why and taps again themselves.
    try {
      await submitRegistration(values);
    } catch (error: unknown) {
      if (error instanceof SmsNotVerifiedError) {
        Toast.show({
          type: "error",
          text1: "SMS kod tasdiqlanmagan",
          text2: "Avval telefoningizga kelgan kodni kiriting",
        });
        return;
      }
      const status = getApiStatus(error);
      if (status === 409) {
        onClose();
        Toast.show({
          type: "error",
          text1: "Diqqat",
          text2: "Avval qurilma yoki aloqa nomeridan ro'yhatdan o'tilgan",
        });
        return;
      }
      Toast.show({
        type: "error",
        text1: "Ro‘yxatdan o‘tib bo‘lmadi",
        text2:
          getApiMessage(error) ??
          (status === 400
            ? "Ma’lumotlarni tekshirib, qaytadan urinib ko‘ring"
            : "Internet aloqasini tekshirib, qaytadan urinib ko‘ring"),
      });
    }
  };

  return (
    <Formik
      initialValues={{
        userName: registerData.userName,
        password: registerData.password,
        confirmPassword: registerData.confirmPassword,
      }}
      validationSchema={Step3Schema}
      onSubmit={handleSubmit}
    >
      {({
        handleChange,
        handleBlur,
        handleSubmit,
        values,
        errors,
        touched,
        isValid,
      }) => (
        <AuthForm
          title="Login va parol"
          subtitle="Kirish uchun login va parol o‘ylab toping"
        >
          <Field
            label="Login"
            icon="user"
            placeholder="Foydalanuvchi nomi"
            value={values.userName}
            onChangeText={handleChange("userName")}
            onBlur={handleBlur("userName")}
            error={touched.userName && errors.userName}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username-new"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
          />
          <Field
            ref={passwordRef}
            label="Parol"
            icon="lock"
            password
            placeholder="Kamida 5 ta belgi"
            value={values.password}
            onChangeText={handleChange("password")}
            onBlur={handleBlur("password")}
            error={touched.password && errors.password}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            returnKeyType="next"
            onSubmitEditing={() => confirmRef.current?.focus()}
          />
          <Field
            ref={confirmRef}
            label="Parolni takrorlang"
            icon="lock"
            password
            placeholder="Parolni qayta kiriting"
            value={values.confirmPassword}
            onChangeText={handleChange("confirmPassword")}
            onBlur={handleBlur("confirmPassword")}
            error={touched.confirmPassword && errors.confirmPassword}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            returnKeyType="done"
            onSubmitEditing={() => {
              if (!isLoading) handleSubmit();
            }}
          />
          <StepButtons>
            <Button
              title="Orqaga"
              variant="secondary"
              icon="chevronLeft"
              onPress={prevStep}
              disabled={isLoading}
              style={{ flex: 1 }}
            />
            <Button
              title="Ro‘yxatdan o‘tish"
              variant="success"
              trailingIcon="check"
              onPress={() => handleSubmit()}
              loading={isLoading}
              disabled={!isValid || isLoading}
              style={{ flex: 1.5 }}
            />
          </StepButtons>
        </AuthForm>
      )}
    </Formik>
  );
};

export default Step3LoginCredentials;
