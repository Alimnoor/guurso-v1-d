"use client";

import { useEffect, useState } from "react";
import { useProfileApiStore } from "@/app/lib/profile-store";
import { useRouter } from "next/navigation";

export default function EditProfilePage() {
  const router = useRouter();
  const { basic, loadingBasic, fetchBasic, patchBasic } = useProfileApiStore();

  const [form, setForm] = useState<any>({});
  const [savingField, setSavingField] = useState("");

  useEffect(() => {
    fetchBasic();
  }, []);

  useEffect(() => {
    if (basic) setForm(basic);
  }, [basic]);

  const saveField = async (field: string) => {
    setSavingField(field);

    await patchBasic({ [field]: form[field] });

    setSavingField("");
  };

  if (!basic) return <div className="p-6">Loading...</div>;

  return (
    <div className="max-w-md mx-auto p-6 space-y-6">

      <h1 className="text-xl font-semibold mb-4">Edit Profile</h1>

      <Field
        label="First Name"
        value={form.first_name}
        onChange={(v) => setForm({ ...form, first_name: v })}
        onSave={() => saveField("first_name")}
        loading={savingField === "first_name"}
      />

      <Field
        label="Last Name"
        value={form.last_name}
        onChange={(v) => setForm({ ...form, last_name: v })}
        onSave={() => saveField("last_name")}
        loading={savingField === "last_name"}
      />

      <Field
        label="Gender"
        type="select"
        value={form.sex}
        onChange={(v) => setForm({ ...form, sex: v })}
        onSave={() => saveField("sex")}
        loading={savingField === "sex"}
        options={[
          { value: "", label: "Select" },
          { value: "M", label: "Male" },
          { value: "F", label: "Female" },
        ]}
      />

      <Field
        label="Birthday"
        type="date"
        value={form.dob}
        onChange={(v) => setForm({ ...form, dob: v })}
        onSave={() => saveField("dob")}
        loading={savingField === "dob"}
      />

      <Field
        label="Bio"
        type="textarea"
        value={form.bio}
        onChange={(v) => setForm({ ...form, bio: v })}
        onSave={() => saveField("bio")}
        loading={savingField === "bio"}
      />
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  onSave,
  loading,
  type = "text",
  options = [],
}: any) {
  return (
    <div className="bg-white shadow rounded-2xl p-4">

      <label className="text-sm text-gray-500">{label}</label>

      {type === "textarea" ? (
        <textarea
          className="border w-full rounded-md p-2 mt-1"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : type === "select" ? (
        <select
          className="border w-full rounded-md p-2 mt-1"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
        >
          {options.map((opt: any) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          className="border w-full rounded-md p-2 mt-1"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
        />
      )}

      <button
        onClick={onSave}
        className="mt-3 w-full bg-blue-600 text-white py-2 rounded-md"
      >
        {loading ? "Saving..." : "Save"}
      </button>
    </div>
  );
}
