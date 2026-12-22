import { Formik } from "formik";
import React, { useRef } from "react";
import { TextInput } from "react-native";
import * as Yup from "yup";
import Button from "@/src/components/ui/Button";
import Field from "@/src/components/ui/Field";
import { useRegister } from "../../context/RegisterContext";
import AuthForm from "../AuthForm";

const Step1Schema = Yup.object().shape({
  firstName: Yup.string()
    .min(2, "Ism kamida 2 ta harfdan iborat bo'lishi kerak")
    .max(50, "Ism 50 ta harfdan oshmasligi kerak")
    .required("Ism kiritish majburiy"),
  lastName: Yup.string()
    .min(2, "Familya kamida 2 ta harfdan iborat bo'lishi kerak")
    .max(50, "Familya 50 ta harfdan oshmasligi kerak")
    .required("Familya kiritish majburiy"),
});

const Step1PersonalInfo: React.FC = () => {
  const { registerData, updateRegisterData, nextStep } = useRegister();
  const lastNameRef = useRef<TextInput>(null);

  const handleNext = (values: { firstName: string; lastName: string }) => {
    updateRegisterData(values);
    nextStep();
  };

  return (
    <Formik
      initialValues={{
        firstName: registerData.firstName,
        lastName: registerData.lastName,
      }}
      validationSchema={Step1Schema}
      onSubmit={handleNext}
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
          title="Ro‘yxatdan o‘tish"
          subtitle="Ism va familiyangizni kiriting"
        >
          <Field
            label="Ism"
            icon="user"
            placeholder="Ismingiz"
            value={values.firstName}
            onChangeText={handleChange("firstName")}
            onBlur={handleBlur("firstName")}
            error={touched.firstName && errors.firstName}
            autoCapitalize="words"
            autoCorrect={false}
            autoComplete="given-name"
            returnKeyType="next"
            onSubmitEditing={() => lastNameRef.current?.focus()}
          />
          <Field
            ref={lastNameRef}
            label="Familiya"
            icon="user"
            placeholder="Familiyangiz"
            value={values.lastName}
            onChangeText={handleChange("lastName")}
            onBlur={handleBlur("lastName")}
            error={touched.lastName && errors.lastName}
            autoCapitalize="words"
            autoCorrect={false}
            autoComplete="family-name"
            returnKeyType="done"
            onSubmitEditing={() => handleSubmit()}
          />
          <Button
            title="Keyingi"
            trailingIcon="arrowRight"
            onPress={() => handleSubmit()}
            disabled={!isValid}
            style={{ marginTop: 4 }}
          />
        </AuthForm>
      )}
    </Formik>
  );
};

export default Step1PersonalInfo;
