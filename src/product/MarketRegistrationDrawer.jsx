import { useEffect, useId, useRef } from "react";
import Icon from "../components/Icon";
import { formatDate } from "../utils/date";
import { regulatorLabel } from "../utils/text";
import { MarketMatches } from "./MarketAndCoverage";
import RegistryLookup from "./RegistryLookup";

export default function MarketRegistrationDrawer({ alert, trigger, returnFocusId, onClose }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const context = [regulatorLabel(alert.source_org), alert.publish_date && formatDate(alert.publish_date)]
    .filter(Boolean).join(" · ");

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => {
      dialog.close();
      const target = trigger?.isConnected ? trigger : document.getElementById(returnFocusId);
      target?.focus({ preventScroll: true });
    };
  }, [trigger, returnFocusId]);

  return (
    <dialog
      ref={dialogRef}
      className="record-detail-backdrop market-registration-dialog"
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="record-detail registry-drawer">
        <header className="record-detail-header registry-drawer-header">
          <div>
            <p className="eyebrow">Market registrations</p>
            <h2 id={titleId}>{alert.product_name || "Product name unavailable"}</h2>
            {context && <p className="registry-drawer-context">{context}</p>}
          </div>
          <button type="button" className="detail-close" aria-label="Close market registrations" onClick={onClose}>
            <Icon name="close" />
          </button>
        </header>
        <div className="registry-drawer-body">
          <MarketMatches recordId={alert.record_id} />
          <RegistryLookup productName={alert.product_name} />
        </div>
      </div>
    </dialog>
  );
}
