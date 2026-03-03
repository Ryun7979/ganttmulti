export const isFileSystemAccessSupported = (): boolean => {
    return 'showOpenFilePicker' in window;
};
