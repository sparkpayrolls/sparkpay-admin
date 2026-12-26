import { useModal } from "@ebay/nice-modal-react";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import { Util } from "../../helpers/util/util";
import { IModalLayout } from "./types";
import { Icon } from "../../components/icon.component/icon.component";

const TITLE_ID = "side-panel-title";

export const ModalLayout = (props: IModalLayout) => {
  const modal = useModal();
  const closeModal = () => {
    modal.hide();
  };

  return (
    <Drawer
      open={modal.visible}
      onClose={closeModal}
      anchor="right"
      // Hiding alone keeps what was typed, so an amount entered for one
      // company would still be there for the next one.
      SlideProps={{ onExited: () => modal.remove() }}
      className={Util.classNames(`modal-layout`, props.className)}
      PaperProps={{
        role: "dialog",
        "aria-modal": true,
        "aria-labelledby": TITLE_ID,
        className: "modal-layout__content",
      }}
    >
      <div className="modal-layout__title-section">
        <Typography id={TITLE_ID} variant="h3" component="h2">
          {props.title}
        </Typography>
        <IconButton
          className="modal-layout__close-btn"
          aria-label="Close"
          onClick={closeModal}
        >
          <Icon name="x" />
        </IconButton>
      </div>

      <div className="modal-layout__body-section">
        {
          // @ts-ignore
          !!props.children && props.children(modal)
        }
      </div>
    </Drawer>
  );
};
