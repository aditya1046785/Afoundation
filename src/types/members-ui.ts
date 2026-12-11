export interface MemberListItem {
  id: string;
  memberId: string;
  membershipType: string;
  isApproved: boolean;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    position?: string | null;
    role?: string;
    isActive: boolean;
  };
}

export interface MemberDetails extends MemberListItem {
  fatherName: string | null;
  dateOfBirth: string | null;
  gender: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  aadharNumber: string | null;
  occupation: string | null;
  joinDate: string;
  expiryDate: string | null;
  user: MemberListItem["user"] & { createdAt: string };
  donations: { id: string; amount: number; status: string; createdAt: string }[];
  certificates: { id: string; certificateNo: string; type: string; issueDate: string }[];
  idCards: { id: string; cardNumber: string; isActive: boolean; issueDate: string; expiryDate: string }[];
}

export interface EditMemberForm {
  name: string;
  phone: string;
  position: string;
  fatherName: string;
  dateOfBirth: string;
  gender: "Male" | "Female" | "Other" | "";
  address: string;
  city: string;
  state: string;
  pincode: string;
  aadharNumber: string;
  occupation: string;
  membershipType: "GENERAL" | "LIFETIME" | "HONORARY" | "STUDENT";
}

export const EMPTY_EDIT_FORM: EditMemberForm = {
  name: "",
  phone: "",
  position: "",
  fatherName: "",
  dateOfBirth: "",
  gender: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  aadharNumber: "",
  occupation: "",
  membershipType: "GENERAL",
};

export function toEditMemberForm(member: MemberDetails): EditMemberForm {
  return {
    name: member.user.name || "",
    phone: member.user.phone || "",
    position: member.user.position || "",
    fatherName: member.fatherName || "",
    dateOfBirth: member.dateOfBirth ? member.dateOfBirth.slice(0, 10) : "",
    gender: (member.gender as EditMemberForm["gender"]) || "",
    address: member.address || "",
    city: member.city || "",
    state: member.state || "",
    pincode: member.pincode || "",
    aadharNumber: member.aadharNumber || "",
    occupation: member.occupation || "",
    membershipType: (member.membershipType as EditMemberForm["membershipType"]) || "GENERAL",
  };
}

export function buildMemberUpdatePayload(form: EditMemberForm) {
  return {
    name: form.name.trim(),
    phone: form.phone.trim() || undefined,
    position: form.position.trim() || undefined,
    fatherName: form.fatherName.trim() || undefined,
    dateOfBirth: form.dateOfBirth || undefined,
    gender: form.gender || undefined,
    address: form.address.trim() || undefined,
    city: form.city.trim() || undefined,
    state: form.state.trim() || undefined,
    pincode: form.pincode.trim() || undefined,
    aadharNumber: form.aadharNumber.trim() || undefined,
    occupation: form.occupation.trim() || undefined,
    membershipType: form.membershipType,
  };
}
