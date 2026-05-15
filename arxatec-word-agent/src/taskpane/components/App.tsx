import * as React from "react";
import { makeStyles } from "@fluentui/react-components";
import { LegalWorkstation } from "./legal-workstation/LegalWorkstation";

const useStyles = makeStyles({
  root: {
    minHeight: "100vh",
  },
});

const App: React.FC = () => {
  const styles = useStyles();
  return (
    <div className={styles.root}>
      <LegalWorkstation />
    </div>
  );
};

export default App;
