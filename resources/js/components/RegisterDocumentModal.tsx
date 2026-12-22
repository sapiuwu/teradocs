import { useState } from 'react';
import { Modal } from './AdminUI';
import { Field, inputClass } from './Card';
import { FileDrop } from './FileDrop';
import { HashMono, HashProgress } from './HashMono';
import { Button } from './Button';
import { formatBytes, hashFile } from '../lib/hash';
import { registerDocument, getActiveTenantId } from '../lib/store';
import {
    useBranches,
    useDepartments,
    useDocumentTypes,
    useOrganizations,
    useTenantSettings,
    useUsers,
} from '../lib/useStore';

type Stage = 'pick' | 'hashing' | 'details';

export function RegisterDocumentModal({ actor, onClose }: { actor: string; onClose: () => void }) {
    const organizations = useOrganizations();
    const branches = useBranches();
    const departments = useDepartments();
    const documentTypes = useDocumentTypes();
    const users = useUsers();
    const settings = useTenantSettings();

    const [stage, setStage] = useState<Stage>('pick');
    const [file, setFile] = useState<{ name: string; size: number } | null>(null);
    const [hash, setHash] = useState('');
    const [number, setNumber] = useState('');
    const [title, setTitle] = useState('');
    const [documentTypeId, setDocumentTypeId] = useState(documentTypes[0]?.id ?? '');
    const [organizationId, setOrganizationId] = useState(organizations[0]?.id ?? '');
    const [departmentId, setDepartmentId] = useState('');
    const [branchId, setBranchId] = useState('');
    const [holderId, setHolderId] = useState('');
    const [issuedAt, setIssuedAt] = useState(new Date().toISOString().slice(0, 10));
    const [validUntil, setValidUntil] = useState('');
    const [error, setError] = useState<string | null>(null);

    const scopedDepartments = departments.filter((dep) => dep.organizationId === organizationId);
    const scopedBranches = branches.filter((branch) => branch.organizationId === organizationId);

    const pick = async (selected: File) => {
        setFile({ name: selected.name, size: selected.size });
        setStage('hashing');
        setHash(await hashFile(selected, settings.hashAlgorithm));
        setStage('details');
    };

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        setError(null);

        if (!number.trim() || !title.trim() || !documentTypeId || !organizationId) {
            setError('Complete the required fields.');

            return;
        }

        const result = registerDocument({
            hash,
            algorithm: settings.hashAlgorithm,
            number,
            title,
            documentTypeId,
            organizationId,
            departmentId: departmentId || null,
            branchId: branchId || null,
            holderId: holderId || null,
            issuedAt,
            validUntil: validUntil || null,
            actor,
        });

        if ('error' in result) {
            setError(result.error);

            return;
        }

        onClose();
    };

    return (
        <Modal
            title="Register a document"
            description="The file is hashed in your browser; only its fingerprint is stored."
            onClose={onClose}
            footer={
                stage === 'details' ? (
                    <>
                        <Button variant="ghost" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button type="submit" form="register-form">
                            Save as draft
                        </Button>
                    </>
                ) : undefined
            }
        >
            {stage === 'pick' && <FileDrop onFile={pick} hint="PDF only · hashed locally, never uploaded" />}

            {stage === 'hashing' && (
                <div className="flex flex-col gap-4">
                    {file && <FileDrop onFile={pick} fileName={file.name} fileSize={file.size} disabled />}
                    <HashProgress label="Computing SHA-256 fingerprint…" />
                </div>
            )}

            {stage === 'details' && (
                <form id="register-form" onSubmit={submit} className="animate-fade-in flex flex-col gap-5">
                    <div className="rounded-xl bg-ink-50 p-3.5 ring-1 ring-ink-200">
                        <div className="mb-2 flex items-center justify-between text-xs text-ink-500">
                            <span className="truncate">{file?.name}</span>
                            <span>{file ? formatBytes(file.size) : ''}</span>
                        </div>
                        <p className="mb-1.5 flex items-center justify-between text-xs font-medium tracking-wide text-ink-500 uppercase">
                            <span>Fingerprint</span>
                            <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] text-ink-600 ring-1 ring-ink-200">
                                {settings.hashAlgorithm}
                            </span>
                        </p>
                        <HashMono hash={hash} full />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <Field label="Document number">
                            <input
                                value={number}
                                onChange={(e) => setNumber(e.target.value)}
                                placeholder="005/SK/2026"
                                className={inputClass}
                            />
                        </Field>
                        <Field label="Document type">
                            <select
                                value={documentTypeId}
                                onChange={(e) => setDocumentTypeId(e.target.value)}
                                className={inputClass}
                            >
                                {documentTypes.map((type) => (
                                    <option key={type.id} value={type.id}>
                                        {type.name} ({type.prefix})
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <Field label="Organization">
                            <select
                                value={organizationId}
                                onChange={(e) => {
                                    setOrganizationId(e.target.value);
                                    setDepartmentId('');
                                }}
                                className={inputClass}
                            >
                                {organizations.map((org) => (
                                    <option key={org.id} value={org.id}>
                                        {org.name}
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <Field label="Department" hint="optional">
                            <select
                                value={departmentId}
                                onChange={(e) => setDepartmentId(e.target.value)}
                                className={inputClass}
                            >
                                <option value="">—</option>
                                {scopedDepartments.map((dep) => (
                                    <option key={dep.id} value={dep.id}>
                                        {dep.name}
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <Field label="Branch" hint="optional">
                            <select
                                value={branchId}
                                onChange={(e) => setBranchId(e.target.value)}
                                className={inputClass}
                            >
                                <option value="">—</option>
                                {scopedBranches.map((branch) => (
                                    <option key={branch.id} value={branch.id}>
                                        {branch.name}
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <Field label="Issued to (portal user)" hint="optional">
                            <select
                                value={holderId}
                                onChange={(e) => setHolderId(e.target.value)}
                                className={inputClass}
                            >
                                <option value="">—</option>
                                {users.map((user) => (
                                    <option key={user.id} value={user.id}>
                                        {user.name} ({user.externalId})
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <Field label="Issue date">
                            <input
                                type="date"
                                value={issuedAt}
                                onChange={(e) => setIssuedAt(e.target.value)}
                                className={inputClass}
                            />
                        </Field>
                        <Field label="Valid until" hint="optional">
                            <input
                                type="date"
                                value={validUntil}
                                onChange={(e) => setValidUntil(e.target.value)}
                                className={inputClass}
                            />
                        </Field>
                    </div>

                    <Field label="Title">
                        <input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Appointment letter"
                            className={inputClass}
                        />
                    </Field>

                    {error && <p className="text-sm text-rose-600">{error}</p>}
                    <input type="hidden" value={getActiveTenantId()} readOnly />
                </form>
            )}
        </Modal>
    );
}
