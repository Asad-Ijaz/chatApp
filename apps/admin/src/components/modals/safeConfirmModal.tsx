import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Typography } from "@/components/shared/typography";
const SafeConfirmModal = ({
  isOpen,
  onClose,
  title,
  text,
  buttonText,
  onConfirm,
  loading,
}: {
  isOpen?: boolean;
  onClose: () => void;
  title: string;
  text: string;
  buttonText: string;
  onConfirm: () => void;
  loading: boolean;
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[600px] text-center rounded-[16px] ">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <Typography variant="TMedium18" className="text-black mt-4">
          {text}
        </Typography>
        <div className="grid grid-cols-2  justify-center gap-2 w-full mt-8  ">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={loading}
            className="   "
          >
            Dismiss
          </Button>
          <Button
            type="submit"
            loading={loading}
            disabled={loading}
            onClick={onConfirm}
          >
            {buttonText}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SafeConfirmModal;
