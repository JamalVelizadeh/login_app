"use client";

import { LockOutlined, UserOutlined } from "@ant-design/icons";
import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation } from "@tanstack/react-query";
import { Button, Flex, Form, Input, notification, Typography } from "antd";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import * as yup from "yup";

type LoginFormData = { email: string; password: string };

const loginSchema = yup.object({
  email: yup
    .string()
    .trim()
    .email("Email is invalid")
    .matches(/@gmail\.com$/, "Only @gmail.com allowed")
    .required("Email is required"),
  password: yup.string().trim().min(8).required("Password is required"),
});

export default function LoginPage() {
  const router = useRouter();

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<LoginFormData>({
    resolver: yupResolver(loginSchema),
    mode: "onChange",
  });

  const loginMutation = useMutation({
    mutationFn: async (data: LoginFormData) => {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.message || "Login failed");
      }

      return res.json();
    },
    onSuccess: (data) => {
      notification.info({
        message: "Two-Factor Authentication Required",
        description:
          "Login successful! Please complete two-factor authentication to continue.",
      });

      localStorage.setItem("token", data.token);
      localStorage.setItem("code", data.code);
      router.push("/two-factor-auth");
    },
    onError: (error: string) => {
      notification.error({
        message: "Wrong Credentials",
        description: "Invalid username or password",
      });
    },
  });

  const onSubmit = (formData: LoginFormData) => {
    loginMutation.mutate(formData);
  };

  return (
    <Flex justify="center" align="center" className="min-h-screen">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col justify-center bg-white shadow rounded-2xl w-[440px] h-[372px] p-[30px]"
      >
        <Flex justify="center" align="center" gap={15}>
          <Form.Item className="flex ">
            <div className="w-[24px] h-[24px] rounded-full bg-blue-500 flex justify-center items-center">
              <div className="w-[12px] h-[12px] rounded-full bg-amber-50"></div>
            </div>
          </Form.Item>
          <Form.Item className="flex ">
            <Typography.Title level={5} className="m-0 ">
              Company
            </Typography.Title>
          </Form.Item>
        </Flex>
        <Flex justify="center" align="center">
          <Form.Item>
            <Typography.Text strong style={{ margin: 0 }}>
              Sign in to your account to continue
            </Typography.Text>
          </Form.Item>
        </Flex>
        <Form.Item>
          <Controller
            name="email"
            control={control}
            render={({ field }) => (
              <Input
                {...field}
                size="large"
                placeholder="Email"
                status={errors.email ? "error" : ""}
                prefix={<UserOutlined />}
              />
            )}
          />
        </Form.Item>
        <Form.Item>
          <Controller
            name="password"
            control={control}
            render={({ field }) => (
              <Input.Password
                {...field}
                size="large"
                type="password"
                placeholder="Password"
                status={errors.password ? "error" : ""}
                prefix={<LockOutlined />}
              />
            )}
          />
        </Form.Item>
        <Form.Item>
          <Button type="default" htmlType="submit" block disabled={!isValid}>
            Log in
          </Button>
        </Form.Item>
      </form>
    </Flex>
  );
}
