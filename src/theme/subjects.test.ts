import { getSubjectLook } from "./subjects";

describe("getSubjectLook", () => {
  it("recognises subjects by API code and by name", () => {
    expect(getSubjectLook("ALGEBRA", "")).toMatchObject({ art: "algebra" });
    expect(getSubjectLook("GEOMETRY", "")).toMatchObject({ art: "geometriya" });
    expect(getSubjectLook("NATIONAL_CERTIFICATE", null).art).toBe("sertifikat");
    expect(getSubjectLook(undefined, "Milliy Sertifikat").art).toBe(
      "sertifikat",
    );
    expect(getSubjectLook("SCHOOL_MATH", "Majburiy Matematika").art).toBe(
      "majburiy",
    );
  });

  it("gives an unknown subject a look by position", () => {
    expect(getSubjectLook("PHYSICS", "Fizika", 1).accent).toBe("violet");
    expect(getSubjectLook("PHYSICS", "Fizika", 5).accent).toBe("violet");
  });
});
