import test, { expect } from '@playwright/test';
import path from 'path';
import { CmsEditor } from '../../pageobjects/CmsEditor';

let editor: CmsEditor;

test.beforeEach(async ({ page }) => {
  editor = await CmsEditor.openMock(page);
});

test('empty while no selection', async () => {
  await expect(editor.detail.values).toHaveCount(0);
  await expect(editor.detail.message).toHaveText('Select a Content Object to edit its values.');
});

test('empty while multi selection', async () => {
  await editor.main.table.row(0).locator.click();
  await editor.page.keyboard.down('Shift');
  await editor.main.table.row(2).locator.click();
  await editor.page.keyboard.up('Shift');
  await expect(editor.detail.values).toHaveCount(0);
  await expect(editor.detail.message).toHaveText('Select a Content Object to edit its values.');
});

test('uri', async () => {
  const uri = editor.detail.uri;
  await editor.main.table.row(0).locator.click();
  await expect(uri.locator).toBeDisabled();
  await expect(uri.locator).toHaveValue('/Dialogs/agileBPM/define_WF/AddTask');
  await editor.main.table.row(1).locator.click();
  await expect(uri.locator).toBeDisabled();
  await expect(uri.locator).toHaveValue('/Dialogs/agileBPM/define_WF/AdhocWorkflowTasks');
});

test('a field for each locale', async () => {
  const noLanguageValue = editor.detail.value('No Language');
  const englishValue = editor.detail.value('English');
  const germanValue = editor.detail.value('German');

  await editor.main.table.row(0).locator.click();
  await expect(editor.detail.values).toHaveCount(2);
  await expect(noLanguageValue.locator).toBeHidden();
  await expect(englishValue.textbox.locator).toHaveValue('Add a task to the sequence');
  await expect(germanValue.textbox.locator).toHaveValue('Aufgabe zum Ablauf hinzufügen');

  await editor.page.keyboard.press('ArrowUp');
  await editor.main.table.row(-3).locator.click();
  await expect(editor.detail.values).toHaveCount(3);
  await expect(noLanguageValue.filePicker).toContainText('Choose File');
  await expect(englishValue.filePicker).toContainText('ImageFile.png');
  await expect(germanValue.filePicker).toContainText('Choose File');

  await editor.main.table.row(-2).locator.click();
  await expect(editor.detail.values).toHaveCount(3);
  await expect(noLanguageValue.textbox.locator).toHaveValue('noLanguageValue');
  await expect(englishValue.textbox.locator).toHaveValue('value');
  await expect(germanValue.textbox.locator).toHaveValue('Wert');

  await editor.main.table.row(-1).locator.click();
  await expect(noLanguageValue.filePicker).toContainText('File.txt');
});

test.describe('delete value', () => {
  test('string', async () => {
    const row = editor.main.table.row(2);
    await row.locator.click();

    const englishValue = editor.detail.value('English');
    const germanValue = editor.detail.value('German');

    await expect(englishValue.delete).toBeEnabled();
    await englishValue.delete.hover();
    await expect(editor.page.locator('.ui-tooltip-content')).toHaveText('Delete value');
    await expect(englishValue.textbox.locator).toHaveValue('Case');
    await englishValue.textbox.expectToHaveNoPlaceholder();
    await expect(row.column(1).value(0)).toHaveText('Case');

    await expect(germanValue.delete).toBeEnabled();
    await germanValue.delete.hover();
    await expect(editor.page.locator('.ui-tooltip-content')).toHaveText('Delete value');
    await expect(germanValue.textbox.locator).toHaveValue('Fall');
    await germanValue.textbox.expectToHaveNoPlaceholder();

    await englishValue.delete.click();

    await expect(englishValue.delete).toBeHidden();
    await expect(englishValue.textbox.locator).toHaveValue('');
    await englishValue.textbox.expectToHavePlaceholder('[no value]');
    await expect(row.column(1).value(0)).toHaveText('');

    await expect(germanValue.delete).toBeDisabled();
    await germanValue.delete.hover();
    await expect(editor.page.locator('.ui-tooltip-content')).toHaveText('The last value cannot be deleted');
    await expect(germanValue.textbox.locator).toHaveValue('Fall');
    await germanValue.textbox.expectToHaveNoPlaceholder();
  });

  test('file', async () => {
    await editor.main.table.locator.focus();
    await editor.page.keyboard.press('ArrowUp');

    const row = editor.main.table.row(-4);
    await row.locator.click();

    const englishValue = editor.detail.value('English');
    const germanValue = editor.detail.value('German');

    await expect(englishValue.fileInput).toHaveAttribute('accept', '.txt');
    await expect(germanValue.fileInput).toHaveAttribute('accept', '.txt');

    await englishValue.selectFile(path.join('test-files', 'TestFile.txt'));

    await expect(englishValue.fileButton).toBeVisible();
    await expect(englishValue.filePicker).toContainText('TestFile.txt');
    await expect(row.column(1).value(0)).toHaveText('TextFile.txt');

    await englishValue.delete.click();

    await expect(englishValue.fileButton).toBeHidden();
    await expect(englishValue.filePicker).toContainText('Choose File');
    await expect(row.column(1).value(0)).toHaveText('');
  });
});

test.describe('update value', () => {
  test('string', async () => {
    const row = editor.main.table.row(2);
    await row.locator.click();

    const englishValue = editor.detail.value('English');

    await expect(englishValue.textbox.locator).toHaveValue('Case');
    await expect(row.column(1).value(0)).toHaveText('Case');

    await englishValue.textbox.locator.fill('New Value');
    await expect(englishValue.textbox.locator).toHaveValue('New Value');
    await expect(row.column(1).value(0)).toHaveText('New Value');
  });

  test.describe('file', () => {
    test('file picker', async () => {
      await editor.main.table.locator.focus();
      await editor.page.keyboard.press('ArrowUp');
      await editor.main.table.row(-4).locator.click();

      const englishValue = editor.detail.value('English');

      await expect(englishValue.filePicker).toContainText('TextFile.txt');

      await englishValue.selectFile(path.join('test-files', 'TestFile.txt'));
      await expect(englishValue.filePicker).toContainText('TestFile.txt');
    });

    test('drag and drop', async () => {
      await editor.main.table.locator.focus();
      await editor.page.keyboard.press('ArrowUp');
      await editor.main.table.row(-4).locator.click();

      const englishValue = editor.detail.value('English');

      await expect(englishValue.filePicker).toContainText('TextFile.txt');

      const dataTransfer = await editor.page.evaluateHandle(() => {
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(new File(['content'], 'TestFile.txt'));
        return dataTransfer;
      });
      await englishValue.filePicker.dispatchEvent('drop', { dataTransfer });
      await expect(englishValue.filePicker).toContainText('TestFile.txt');
    });
  });
});

test('openFile', async () => {
  await editor.main.table.locator.focus();
  await editor.page.keyboard.press('ArrowUp');
  await editor.main.table.row(-4).locator.click();

  const msg0 = editor.consoleLog();
  await editor.detail.value('English').fileButton.click();
  expect(await msg0).toContain('openFile');
  expect(await msg0).toContain(`"url":"/test/cm/test$1/Files/TextFile?l=en"`);
  expect(await msg0).toContain(`"co":"/Files/TextFile"`);

  const msg1 = editor.consoleLog();
  await editor.detail.value('German').fileButton.click();
  expect(await msg1).toContain('openFile');
  expect(await msg1).toContain(`"url":"/test/cm/test$1/Files/TextFile?l=de"`);
  expect(await msg0).toContain(`"co":"/Files/TextFile"`);
});

test('deleteValueButtonState', async () => {
  await editor.main.table.row(0).locator.click();
  const englishValue = editor.detail.value('English');
  const germanValue = editor.detail.value('German');

  await expect(englishValue.delete).toBeVisible();
  await expect(englishValue.delete).toBeEnabled();
  await englishValue.delete.hover();
  await expect(editor.page.locator('.ui-tooltip-content')).toHaveText('Delete value');

  await expect(germanValue.delete).toBeVisible();
  await expect(germanValue.delete).toBeEnabled();
  await germanValue.delete.hover();
  await expect(editor.page.locator('.ui-tooltip-content')).toHaveText('Delete value');

  await englishValue.delete.click();
  await expect(englishValue.delete).toBeHidden();

  await expect(germanValue.delete).toBeVisible();
  await expect(germanValue.delete).toBeDisabled();
  await germanValue.delete.hover();
  await expect(editor.page.locator('.ui-tooltip-content')).toHaveText('The last value cannot be deleted');
});
