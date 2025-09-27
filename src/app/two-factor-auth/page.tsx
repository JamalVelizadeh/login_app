"use client";

import { ArrowLeftOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import {
  Button,
  Col,
  Flex,
  Form,
  InputNumber,
  InputNumberProps,
  notification,
  Row,
  Typography,
} from "antd";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function TwoFactorAuth() {
  const router = useRouter();

  const inputRefs = useRef<Array<InputNumberProps | null>>([]);
  const codeRef = useRef<number[]>(Array(6).fill(undefined));
  const [localStorageCode, setLocalStorageCode] = useState<string>("");
  const [success, setSuccess] = useState<boolean>(false);
  const [error, setError] = useState<boolean>(false);
  const [timer, setTimer] = useState(180);

  useEffect(() => {
    const data = localStorage.getItem("code");
    setLocalStorageCode(data ?? "");
    console.log(localStorageCode);
  }, []);

  useEffect(() => {
    if (timer <= 0) {
      setError(false);
      return;
    }
    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  const getNewCodeMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/auth/code");
      if (!res.ok) throw new Error("Failed to get new code");
      return res.json();
    },
    onSuccess: (data) => {
      localStorage.removeItem("code");
      localStorage.setItem("code", data.code.toString());
      setLocalStorageCode(data.code.toString());
      setTimer(180);
    },
    onError: (error: any) => {
      notification.error({
        message: "Something went wrong",
      });
    },
  });

  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const sec = (seconds % 60).toString().padStart(2, "0");
    return `${min}:${sec}`;
  };

  const handleChange = (value: number | null, index: number) => {
    if (value !== null && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    setError(false);
    codeRef.current[index] = value || 0;

    const code = codeRef.current.join("");

    if (code.length === 6) {
      if (localStorageCode === code) {
        setSuccess(true);
        setTimer(0);
        return;
      }
      setSuccess(false);
      setError(true);
    }
  };

  return (
    <Flex justify="center" align="center" className="min-h-screen">
      <form className="flex flex-col justify-center bg-white shadow rounded-2xl w-[440px] h-[372px] p-[30px]">
        <Row
          align="middle"
          justify="space-between"
          className="w-full relative py-4 px-6"
        >
          <Col>
            <ArrowLeftOutlined
              className="text-xl cursor-pointer"
              onClick={() => router.back()}
            />
          </Col>

          <Col flex="auto">
            <Row justify="center" align="middle" gutter={8}>
              <Col>
                <div className="w-6 h-6 rounded-full bg-blue-500 flex justify-center items-center">
                  <div className="w-3 h-3 rounded-full bg-amber-50"></div>
                </div>
              </Col>
              <Col>
                <Typography.Title level={5} className="m-0">
                  Company
                </Typography.Title>
              </Col>
            </Row>
          </Col>

          <Col style={{ visibility: "hidden" }}>
            <ArrowLeftOutlined />
          </Col>
        </Row>
        <Flex justify="center" align="center" vertical wrap>
          <Form.Item>
            <Typography.Title level={3} style={{ margin: 0 }}>
              Two-Factor Authentication
            </Typography.Title>
          </Form.Item>
          <Form.Item>
            <Flex
              wrap
              className="w-[250px] text-center"
              justify="center"
              align="center"
            >
              <Typography.Text style={{ margin: 0 }}>
                Enter the 6-digit code from the Google Authenticator app
              </Typography.Text>
            </Flex>
          </Form.Item>
        </Flex>

        <Flex justify="center" align="center" gap={20} vertical>
          <Flex
            gap={35}
            align="center"
            justify="center"
            className="w-[370px] ml-2.5"
          >
            {[...Array(6)].map((_, index) => (
              <InputNumber
                key={index}
                maxLength={1}
                size="large"
                status={error ? "error" : ""}
                disabled={!timer}
                controls={false}
                className="w-8 h-12 text-center text-2xl"
                ref={(el) => (inputRefs?.current[index] = el)}
                onChange={(val) => handleChange(val, index)}
              />
            ))}
          </Flex>
          {success ? (
            <Flex justify="stretch" align="stretch" className="w-full mt-2">
              <Button
                type="primary"
                className="w-full"
                onClick={() => {
                  localStorage.removeItem("code");
                  notification.success({
                    message: "Two-Factor Authentication Passed Successufully",
                    description: "Login successful!",
                  });
                }}
              >
                Continue
              </Button>
            </Flex>
          ) : timer > 0 ? (
            <Flex justify="center" className="mt-2">
              Get a new code in {formatTime(timer)}
            </Flex>
          ) : (
            <Flex justify="stretch" align="stretch" className="w-full mt-2">
              <Button
                type="primary"
                className="w-full"
                onClick={() => {
                  setTimer(30);
                  setError(false);
                  codeRef.current = [];
                  getNewCodeMutation.mutate();
                }}
              >
                Get new
              </Button>
            </Flex>
          )}
        </Flex>
      </form>
    </Flex>
  );
}
