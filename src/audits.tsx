import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "@/index.css"
import { Audits } from "@/components/azurro/Audits"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Audits />
  </StrictMode>
)
