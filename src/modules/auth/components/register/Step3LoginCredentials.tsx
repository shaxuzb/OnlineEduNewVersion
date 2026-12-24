import { Formik } from "formik";
import React, { useRef, useState } from "react";
import { TextInput } from "react-native";
import Toast from "react-native-toast-message";
import * as Yup from "yup";
import Button from "@/src/components/ui/Button";
import Field from "@/src/components/ui/Field";
import {
  SmsNotVerifiedError,
  useRegister,
} from "../../context/RegisterContext";
import {
  CredentialsError,
  getCredentialsError,
} from "../../utils/registrationErrors";
import AuthForm, { FormError, StepButtons } from "../AuthForm";

const Step3Schema = Yup.object().shape({
  userName: Yup.string()
    .min(5, "Login kamida 5 ta belgidan iborat bo'lishi kerak")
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

const Step3LoginCredentials: React.FC = () => {
  const { registerData, prevStep, submitRegistration, isLoading } =
    useRegister();
  const [serverError, setServerError] = useState<CredentialsError>({});
  const passwordRef = useRef<TextInput>(null);
  const confirmRef = useRef<TextInput>(null);

  const handleSubmit = async (values: {
    userName: string;
    password: string;
    confirmPassword: string;
  }) => {
    // Sent once; on an error the user reads why, here, and taps again.
    setServerError({});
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
      setServerError(getCredentialsError(error));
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
            placeholder="Kamida 5 ta belgi"
            value={values.userName}
            onChangeText={(value) => {
              setServerError({});
              handleChange("userName")(value);
            }}
            onBlur={handleBlur("userName")}
            error={
              (touched.userName && errors.userName) || serverError.userName
            }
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
            onChangeText={(value) => {
              setServerError({});
              handleChange("password")(value);
            }}
            onBlur={handleBlur("password")}
            error={
              (touched.password && errors.password) || serverError.password
            }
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
          <FormError message={serverError.form} />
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
