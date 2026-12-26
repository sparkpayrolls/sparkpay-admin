import { useModal } from "@ebay/nice-modal-react";
import Drawer from "@mui/material/Drawer";
import { Util } from "../../helpers/util/util";
import { IModalLayout } from "./types";
import { Icon } from "../../components/icon.component/icon.component";

export const ModalLayout = (props: IModalLayout) => {
  const modal = useModal();
  const closeModal = () => {
    modal.hide();
    setTimeout(modal.remove.bind(modal), 200);
  };

  return (
    <Drawer
      open={modal.visible}
      onClose={closeModal}
      anchor="right"
      className={Util.classNames(`modal-layout`, props.className)}
    >
      <div className="modal-layout__content">
        <div className="modal-layout__title-section">
          <p className="modal-layout__title-text">{props.title}</p>
          <button
            className="modal-layout__close-btn"
            aria-label="Close"
            type="button"
            onClick={modal.hide}
          >
            <Icon name="x" className="table__icon" />
          </button>
        </div>

        <div className="modal-layout__body-section">
          {
            // @ts-ignore
            !!props.children && props.children(modal)
          }
        </div>
      </div>
    </Drawer>
  );
};
