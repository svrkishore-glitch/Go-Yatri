import { Download, Share2, Wallet } from "lucide-react";
import toast from "react-hot-toast";
import { downloadBlob, getTicketFilename, generateTicketPdf, shareTicketPdf } from "../../services/tickets/pdfTicketService";

export default function ActionButtons({ ticket }) {
  const handleDownload = () => {
    if (!ticket) {
      toast.error("Ticket details are unavailable");
      return;
    }
    const blob = generateTicketPdf(ticket);
    downloadBlob(blob, getTicketFilename(ticket));
    toast.success("Ticket PDF downloaded");
  };

  const handleShare = async () => {
    if (!ticket) {
      toast.error("Ticket details are unavailable");
      return;
    }
    try {
      const result = await shareTicketPdf(ticket);
      if (result === "downloaded") toast.success("Sharing is unavailable here, so the PDF was downloaded");
      else toast.success("Ticket ready to share");
    } catch (error) {
      if (error?.name !== "AbortError") toast.error("Unable to share ticket");
    }
  };

  const handleWallet = () => {
    toast("Wallet pass support is not enabled yet");
  };

  return (
    <div className="grid grid-cols-3 gap-3">
      <button
        onClick={handleDownload}
        className="flex flex-col items-center gap-2 py-3.5 px-2 bg-white rounded-2xl border border-gray-200 shadow-sm hover:border-primary/40 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group"
      >
        <div className="w-9 h-9 rounded-xl bg-primary/8 flex items-center justify-center group-hover:bg-primary/15 transition-colors">
          <Download size={18} className="text-primary" />
        </div>
        <span className="text-[11px] font-semibold text-gray-600 group-hover:text-primary transition-colors">
          Download Ticket
        </span>
      </button>

      <button
        onClick={handleShare}
        className="flex flex-col items-center gap-2 py-3.5 px-2 bg-white rounded-2xl border border-gray-200 shadow-sm hover:border-primary/40 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group"
      >
        <div className="w-9 h-9 rounded-xl bg-primary/8 flex items-center justify-center group-hover:bg-primary/15 transition-colors">
          <Share2 size={18} className="text-primary" />
        </div>
        <span className="text-[11px] font-semibold text-gray-600 group-hover:text-primary transition-colors">
          Share Ticket
        </span>
      </button>

      <button
        onClick={handleWallet}
        className="flex flex-col items-center gap-2 py-3.5 px-2 bg-white rounded-2xl border border-gray-200 shadow-sm hover:border-primary/40 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group"
      >
        <div className="w-9 h-9 rounded-xl bg-primary/8 flex items-center justify-center group-hover:bg-primary/15 transition-colors">
          <Wallet size={18} className="text-primary" />
        </div>
        <span className="text-[11px] font-semibold text-gray-600 group-hover:text-primary transition-colors">
          Add to Wallet
        </span>
      </button>
    </div>
  );
}
