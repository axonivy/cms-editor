import {
  BasicDialogHeader,
  BrowserDialogContent,
  Button,
  Dialog,
  DialogTrigger,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  useDialogHotkeys,
  useHotkeys
} from '@axonivy/ui-components';
import { IvyIcons } from '@axonivy/ui-icons';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useKnownHotkeys } from '../../../../utils/hotkeys';
import type { Language } from '../../../../utils/language-utils';
import { LanguageBrowser } from './LanguageBrowser';
import { LANGUAGE_MANAGER_DIALOG_HOTKEY_IDS } from './LanguageManager';

type AddLanguageProps = {
  languages: Array<Language>;
  addLanguage: (language: Language) => void;
};

export const AddLanguage = ({ languages, addLanguage }: AddLanguageProps) => {
  const { t } = useTranslation();
  const { open, onOpenChange } = useDialogHotkeys(['addLanguageDialog']);
  const { addLanguage: shortcut } = useKnownHotkeys();
  const triggerRef = useRef<HTMLButtonElement>(null);
  useHotkeys(shortcut.hotkey, () => onOpenChange(true), { scopes: LANGUAGE_MANAGER_DIALOG_HOTKEY_IDS, keyup: true, enabled: !open });
  return (
    <Dialog open={open} modal={false} onOpenChange={open => onOpenChange(open)}>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <DialogTrigger asChild>
              <Button ref={triggerRef} icon={IvyIcons.Plus} aria-label={shortcut.label} />
            </DialogTrigger>
          </TooltipTrigger>
          <TooltipContent>{shortcut.label}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <BrowserDialogContent
        finalFocus={triggerRef}
        initialFocus={() => document.querySelector('.ui-dialog-content input')}
        onKeyDownCapture={event => {
          if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            onOpenChange(false);
          }
        }}
      >
        <BasicDialogHeader
          title={t('dialog.languageManager.languageBrowser.title')}
          description={t('dialog.languageManager.languageBrowser.description')}
        />
        <LanguageBrowser languages={languages} addLanguage={addLanguage} closeDialog={() => onOpenChange(false)} />
      </BrowserDialogContent>
    </Dialog>
  );
};
