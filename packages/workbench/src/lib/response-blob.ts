/**
 * Electron 渲染进程在内存紧张时 response.blob() 会抛 TypeError: Failed to fetch，
 * 而 arrayBuffer() 仍可正常读取；统一先读缓冲区再组装 Blob，保留响应的 MIME 类型。
 */
export async function responseBlob(response: Response): Promise<Blob> {
    const type = response.headers.get("content-type") || "";
    const buffer = await response.arrayBuffer();
    return new Blob([buffer], type ? { type } : undefined);
}
