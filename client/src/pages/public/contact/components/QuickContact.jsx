import { Phone, Mail } from "lucide-react";

const contacts = [
  {
    icon: Phone,
    label: "Gọi cho chúng tôi",
    value: "0901 234 567",
    href: "tel:0901234567",
  },
  {
    icon: Mail,
    label: "Email cho chúng tôi",
    value: "hello@irongyms.vn",
    href: "mailto:hello@irongyms.vn",
  },
];

export default function QuickContact() {
  return (
    <div className="space-y-6 border-t border-base-content/10 pt-6">
      {contacts.map(({ icon: Icon, label, value, href }) => (
        <a
          key={label}
          href={href}
          className="flex items-center gap-6 rounded-field p-2 -m-2 transition-colors hover:bg-base-300"
        >
          <div className="flex size-12 items-center justify-center rounded-full bg-base-300 text-primary">
            <Icon size={20} />
          </div>
          <div>
            <p className="text-[10px] font-bold tracking-widest text-base-content/50 uppercase">
              {label}
            </p>
            <p className="text-lg font-bold text-base-content">{value}</p>
          </div>
        </a>
      ))}
    </div>
  );
}
