"use client";

import { useRef, useState, type ChangeEvent, type CSSProperties } from "react";
import { File, Minus, Plus } from "lucide-react";
import styles from "./page.module.css";
import { Input } from "@/components/ui/input";
import { RegistrationWorkspace } from "@/features/registration-view/RegistrationWorkspace";
import {
  WorkspaceViewSwitcher,
  type WorkspaceView,
} from "@/features/registration-view/WorkspaceViewSwitcher";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

// PDFファイル
type PdfFileItem = {
  id: string;
  file: File;
};

type PdfSidebarProps = {
  pdfFiles: PdfFileItem[];
  activeFileId: string | null;
  onFilesAdded: (files: File[]) => void;
  onFileSelected: (id: string) => void;
};

function PdfSidebar({
  pdfFiles,
  activeFileId,
  onFilesAdded,
  onFileSelected,
}: PdfSidebarProps) {
  // ファイル追加コンポーネントのuseRef
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    onFilesAdded(Array.from(event.currentTarget.files ?? []));
    event.currentTarget.value = "";
  }

  return (
    <Sidebar collapsible="offcanvas" className={styles.sidebar}>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>ファイル一覧</SidebarGroupLabel>
          <SidebarGroupAction
            className="right-10"
            aria-label="PDFを追加"
            title="PDFを追加"
            onClick={() => fileInputRef.current?.click()}
          >
            <Plus />
          </SidebarGroupAction>
          <Input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            multiple
            className="hidden"
            tabIndex={-1}
            onChange={handleFileChange}
          />
          <SidebarGroupAction aria-label="PDFを削除" title="PDFを削除" disabled>
            <Minus />
          </SidebarGroupAction>
          {pdfFiles.length > 0 && (
            <SidebarGroupContent>
              <SidebarMenu className={styles.fileMenu}>
                {pdfFiles.map(({ id, file }) => (
                  <SidebarMenuItem key={id}>
                    <SidebarMenuButton
                      className="text-xs"
                      isActive={activeFileId === id}
                      onClick={() => onFileSelected(id)}
                      title={file.name}
                    >
                      <File aria-hidden="true" />
                      <span>{file.name}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          )}
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

export default function Home() {
  // 追加されたファイル群State
  const [pdfFiles, setPdfFiles] = useState<PdfFileItem[]>([]);
  // 選択中のファイルState("inspextor" | "document")
  const [activeFileId, setActiveFileId] = useState<string | null>(null);
  const [workspaceView, setWorkspaceView] = useState<WorkspaceView>("document");
  // 選択中のファイルオブジェクト type PdfFileItem={id: string; file: File;}
  const activeFile = pdfFiles.find((item) => item.id === activeFileId);
  // ファイルダイアログのイベントハンドラ関数
  function handleFilesAdded(files: File[]) {
    if (files.length === 0) return;

    const addedFiles = files.map((file) => ({ id: crypto.randomUUID(), file }));
    setPdfFiles((current) => [...current, ...addedFiles]);
    setActiveFileId((current) => current ?? addedFiles[0].id);
  }

  return (
    <div className={styles.page}>
      <div className={styles.viewToolbar}>
        <WorkspaceViewSwitcher
          value={workspaceView}
          onChange={setWorkspaceView}
        />
      </div>
      <div className={styles.shell}>
        <SidebarProvider
          style={
            {
              minHeight: "calc(100svh - 82px)",
              "--sidebar-width": "calc(16rem + 50px)",
            } as CSSProperties
          }
        >
          <PdfSidebar
            pdfFiles={pdfFiles}
            activeFileId={activeFileId}
            onFilesAdded={handleFilesAdded}
            onFileSelected={setActiveFileId}
          />
          <main className={styles.workspace}>
            <div className={styles.workspaceToolbar}>
              <SidebarTrigger
                aria-label="ファイル一覧の開閉"
                title="ファイル一覧の開閉"
              />
            </div>
            <RegistrationWorkspace
              key={activeFile?.id ?? "empty"}
              file={activeFile?.file ?? null}
              view={workspaceView}
            />
          </main>
        </SidebarProvider>
      </div>
    </div>
  );
}
