import kmsApiClient from "./client";

export const listUserTypes = () => kmsApiClient.get("/api/users/userTypes").then((r) => r.data);
