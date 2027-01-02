import { useEffect, useState } from 'react';
import { Button } from '@ne2-studio/ui/button';
import { Checkbox } from '@ne2-studio/ui/checkbox';
import { DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@ne2-studio/ui/dialog';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@ne2-studio/ui/field';
import { FormDialog } from '@ne2-studio/ui/form-dialog';
import { Input } from '@ne2-studio/ui/input';
import { Textarea } from '@ne2-studio/ui/textarea';
import { useFormStore } from '../store/useFormStore';
import { Form } from '../types';

interface FormEditorProps {
  form: Form | null;
  onClose: () => void;
}

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export function FormEditor({ form, onClose }: FormEditorProps) {
  const { getForm, createForm, updateForm } = useFormStore();
  const isEditing = form !== null;

  const [isLoading, setIsLoading] = useState(isEditing);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(isEditing);
  const [description, setDescription] = useState('');
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [notificationEmail, setNotificationEmail] = useState('');
  const [thankYouUrl, setThankYouUrl] = useState('');

  useEffect(() => {
    if (!form) return;

    setIsLoading(true);
    getForm(form.id)
      .then((full) => {
        setName(full.name);
        setSlug(full.slug);
        setDescription(full.description ?? '');
        setNotificationsEnabled(full.notificationsEnabled);
        setNotificationEmail(full.notificationEmail ?? '');
        setThankYouUrl(full.thankYouUrl ?? '');
      })
      .catch((err) => setError((err as Error).message))
      .finally(() => setIsLoading(false));
  }, [form]);

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slugTouched) setSlug(slugify(value));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) return setError('Name is required.');
    if (!slug.trim()) return setError('Slug is required.');
    if (notificationsEnabled && !notificationEmail.trim()) {
      return setError('Notification email is required when notifications are enabled.');
    }

    const input = {
      name: name.trim(),
      slug: slug.trim(),
      description: description.trim() || null,
      notificationsEnabled,
      notificationEmail: notificationEmail.trim() || null,
      thankYouUrl: thankYouUrl.trim() || null,
    };

    setIsSaving(true);
    try {
      if (form) {
        await updateForm(form.id, input);
      } else {
        await createForm(input);
      }
      onClose();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <FormDialog
      open
      onOpenChange={(open) => !open && onClose()}
      values={isLoading ? undefined : [name, slug, description, notificationsEnabled, notificationEmail, thankYouUrl]}
      saving={isSaving}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit form' : 'New form'}</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <p role="status" className="text-muted-foreground">Loading…</p>
        ) : (
          <form onSubmit={handleSubmit}>
            <DialogBody>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="form-name">Name</FieldLabel>
                  <Input
                    id="form-name"
                    type="text"
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="Contact Form"
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="form-slug">Slug</FieldLabel>
                  <Input
                    id="form-slug"
                    type="text"
                    value={slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(e.target.value);
                    }}
                    placeholder="contact"
                    aria-describedby="form-slug-endpoint"
                    className="font-mono"
                  />
                  <FieldDescription id="form-slug-endpoint" className="wrap-anywhere">
                    Public endpoint: <code className="font-mono text-xs">/api/forms/{slug || '…'}/submit</code>
                  </FieldDescription>
                </Field>

                <Field>
                  <FieldLabel htmlFor="form-description">Description (optional)</FieldLabel>
                  <Textarea
                    id="form-description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={2}
                  />
                </Field>

                <Field orientation="horizontal">
                  <Checkbox
                    id="form-notifications"
                    checked={notificationsEnabled}
                    onCheckedChange={setNotificationsEnabled}
                  />
                  <FieldLabel htmlFor="form-notifications">Send email notification on new submission</FieldLabel>
                </Field>

                {notificationsEnabled && (
                  <Field>
                    <FieldLabel htmlFor="form-notification-email">Notification email</FieldLabel>
                    <Input
                      id="form-notification-email"
                      type="email"
                      value={notificationEmail}
                      onChange={(e) => setNotificationEmail(e.target.value)}
                      placeholder="owner@example.com"
                    />
                  </Field>
                )}

                <Field>
                  <FieldLabel htmlFor="form-thank-you-url">Thank-you URL (optional)</FieldLabel>
                  <Input
                    id="form-thank-you-url"
                    type="url"
                    value={thankYouUrl}
                    onChange={(e) => setThankYouUrl(e.target.value)}
                    placeholder="https://example.com/thank-you"
                  />
                </Field>
              </FieldGroup>
            </DialogBody>

            <FieldError>{error}</FieldError>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? 'Saving…' : 'Save'}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </FormDialog>
  );
}
