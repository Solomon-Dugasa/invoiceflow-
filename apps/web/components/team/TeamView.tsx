"use client";

import { useCallback, useEffect, useState } from "react";
import { InviteForm } from "@/components/team/InviteForm";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { useAuth } from "@/context/AuthContext";
import { formatDate, initials } from "@/lib/format";
import { canManageTeam, roleLabel } from "@/lib/permissions";
import { getTeamErrorMessage } from "@/lib/team-errors";
import {
  changeMemberRole,
  fetchMembers,
  fetchPendingInvites,
  removeMember,
  revokeInvite,
} from "@/lib/team";
import type { PendingInvite, Role, TeamMember } from "@/lib/types";
import { cn } from "@/lib/cn";

const roleStyles: Record<Role, string> = {
  OWNER: "bg-brand text-white",
  ACCOUNTANT: "bg-brand-soft text-brand",
  VIEWER: "bg-canvas text-muted",
};

const roleDescriptions: Record<Role, string> = {
  OWNER: "Full access, including team management and billing.",
  ACCOUNTANT: "Can create clients, invoices, and send them to customers.",
  VIEWER: "Can view clients, invoices, and dashboard data only.",
};

export function TeamView() {
  const { user } = useAuth();
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [invites, setInvites] = useState<PendingInvite[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [updatingMemberId, setUpdatingMemberId] = useState<string | null>(null);
  const [revokingInviteId, setRevokingInviteId] = useState<string | null>(null);

  const canManage = user ? canManageTeam(user.role) : false;

  const loadTeam = useCallback(async () => {
    setError("");

    try {
      const membersData = await fetchMembers();
      setMembers(membersData.members);

      if (canManage) {
        const invitesData = await fetchPendingInvites();
        setInvites(invitesData.invites);
      } else {
        setInvites([]);
      }
    } catch (loadError) {
      setError(getTeamErrorMessage(loadError));
    } finally {
      setIsLoading(false);
    }
  }, [canManage]);

  useEffect(() => {
    loadTeam();
  }, [loadTeam]);

  async function handleRoleChange(member: TeamMember, role: Role) {
    if (role === "OWNER" || role === member.role) return;

    setError("");
    setSuccess("");
    setUpdatingMemberId(member.id);

    try {
      await changeMemberRole(member.id, role);
      setSuccess(`${member.name}'s role was updated.`);
      await loadTeam();
    } catch (roleError) {
      setError(getTeamErrorMessage(roleError));
    } finally {
      setUpdatingMemberId(null);
    }
  }

  async function handleRemove(member: TeamMember) {
    const confirmed = window.confirm(
      `Remove ${member.name} from the workspace? They will lose access immediately.`,
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setUpdatingMemberId(member.id);

    try {
      await removeMember(member.id);
      setSuccess(`${member.name} has been removed.`);
      await loadTeam();
    } catch (removeError) {
      setError(getTeamErrorMessage(removeError));
    } finally {
      setUpdatingMemberId(null);
    }
  }

  async function handleRevoke(invite: PendingInvite) {
    const confirmed = window.confirm(
      `Revoke the invite sent to ${invite.email}?`,
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setRevokingInviteId(invite.id);

    try {
      await revokeInvite(invite.id);
      setSuccess(`Invite to ${invite.email} was revoked.`);
      await loadTeam();
    } catch (revokeError) {
      setError(getTeamErrorMessage(revokeError));
    } finally {
      setRevokingInviteId(null);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        description="See who has access to this workspace and invite new teammates."
        action={
          canManage ? (
            <Button
              fullWidth={false}
              onClick={() => setInviteOpen(true)}
              className="px-5"
            >
              Invite member
            </Button>
          ) : null
        }
      />

      {!canManage ? (
        <div className="rounded-[24px] bg-brand-soft px-5 py-4 text-sm text-brand">
          Only the workspace owner can invite teammates or change roles.
        </div>
      ) : null}

      {success ? (
        <Alert title="Success" tone="success">
          {success}
        </Alert>
      ) : null}

      {error ? <Alert title="Something went wrong">{error}</Alert> : null}

      <div className="grid gap-4 lg:grid-cols-3">
        {(["OWNER", "ACCOUNTANT", "VIEWER"] as Role[]).map((role) => (
          <div
            key={role}
            className="rounded-[24px] bg-surface p-5 shadow-[0_12px_40px_rgba(15,23,42,0.05)]"
          >
            <span
              className={cn(
                "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                roleStyles[role],
              )}
            >
              {roleLabel(role)}
            </span>
            <p className="mt-3 text-sm leading-6 text-muted">
              {roleDescriptions[role]}
            </p>
          </div>
        ))}
      </div>

      {isLoading ? (
        <div className="rounded-[24px] bg-surface p-10 shadow-[0_12px_40px_rgba(15,23,42,0.05)]">
          <div className="mx-auto size-8 animate-spin rounded-full border-2 border-brand/20 border-t-brand" />
        </div>
      ) : members.length === 0 ? (
        <EmptyState
          title="No team members yet"
          description="Invite your first teammate to collaborate in this workspace."
          action={
            canManage ? (
              <Button
                fullWidth={false}
                onClick={() => setInviteOpen(true)}
                className="px-5"
              >
                Invite member
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="overflow-hidden rounded-[24px] bg-surface shadow-[0_12px_40px_rgba(15,23,42,0.05)]">
          <div className="border-b border-line/80 px-5 py-4">
            <h3 className="text-lg font-semibold text-ink">Members</h3>
            <p className="text-sm text-muted">
              {members.length} {members.length === 1 ? "person" : "people"} in
              this workspace
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-line/80 bg-canvas/60 text-muted">
                <tr>
                  <th className="px-5 py-4 font-medium">Member</th>
                  <th className="px-5 py-4 font-medium">Role</th>
                  <th className="px-5 py-4 font-medium">Joined</th>
                  {canManage ? (
                    <th className="px-5 py-4 font-medium text-right">Actions</th>
                  ) : null}
                </tr>
              </thead>
              <tbody>
                {members.map((member) => {
                  const isCurrentUser = member.id === user?.id;
                  const isOwner = member.role === "OWNER";
                  const isUpdating = updatingMemberId === member.id;

                  return (
                    <tr
                      key={member.id}
                      className="border-b border-line/60 last:border-b-0"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-brand">
                            {initials(member.name)}
                          </div>
                          <div>
                            <p className="font-medium text-ink">
                              {member.name}
                              {isCurrentUser ? (
                                <span className="ml-2 text-xs font-normal text-muted">
                                  (You)
                                </span>
                              ) : null}
                            </p>
                            <p className="text-muted">{member.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        {canManage && !isOwner && !isCurrentUser ? (
                          <select
                            value={member.role}
                            disabled={isUpdating}
                            onChange={(event) =>
                              handleRoleChange(
                                member,
                                event.target.value as Role,
                              )
                            }
                            className="h-10 rounded-xl border border-line/80 bg-canvas px-3 text-sm text-ink outline-none focus:border-brand"
                          >
                            <option value="ACCOUNTANT">Accountant</option>
                            <option value="VIEWER">Viewer</option>
                          </select>
                        ) : (
                          <span
                            className={cn(
                              "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                              roleStyles[member.role],
                            )}
                          >
                            {roleLabel(member.role)}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-muted">
                        {formatDate(member.createdAt)}
                      </td>
                      {canManage ? (
                        <td className="px-5 py-4 text-right">
                          {!isOwner && !isCurrentUser ? (
                            <button
                              type="button"
                              disabled={isUpdating}
                              onClick={() => handleRemove(member)}
                              className="rounded-full px-3 py-1.5 text-sm font-medium text-danger transition-colors hover:bg-danger-soft disabled:opacity-50"
                            >
                              Remove
                            </button>
                          ) : (
                            <span className="text-sm text-muted">—</span>
                          )}
                        </td>
                      ) : null}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {canManage ? (
        <div className="overflow-hidden rounded-[24px] bg-surface shadow-[0_12px_40px_rgba(15,23,42,0.05)]">
          <div className="border-b border-line/80 px-5 py-4">
            <h3 className="text-lg font-semibold text-ink">Pending invites</h3>
            <p className="text-sm text-muted">
              Invitations that haven&apos;t been accepted yet.
            </p>
          </div>

          {invites.length === 0 ? (
            <div className="px-5 py-8 text-sm text-muted">
              No pending invites. Send one when you&apos;re ready to add someone
              new.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-line/80 bg-canvas/60 text-muted">
                  <tr>
                    <th className="px-5 py-4 font-medium">Email</th>
                    <th className="px-5 py-4 font-medium">Role</th>
                    <th className="px-5 py-4 font-medium">Invited by</th>
                    <th className="px-5 py-4 font-medium">Expires</th>
                    <th className="px-5 py-4 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {invites.map((invite) => (
                    <tr
                      key={invite.id}
                      className="border-b border-line/60 last:border-b-0"
                    >
                      <td className="px-5 py-4 font-medium text-ink">
                        {invite.email}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
                            roleStyles[invite.role],
                          )}
                        >
                          {roleLabel(invite.role)}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-muted">
                        {invite.invitedBy.name}
                      </td>
                      <td className="px-5 py-4 text-muted">
                        {formatDate(invite.expiresAt)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          disabled={revokingInviteId === invite.id}
                          onClick={() => handleRevoke(invite)}
                          className="rounded-full px-3 py-1.5 text-sm font-medium text-danger transition-colors hover:bg-danger-soft disabled:opacity-50"
                        >
                          Revoke
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}

      <InviteForm
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        onSuccess={() => {
          setSuccess("Invite sent successfully.");
          loadTeam();
        }}
      />
    </div>
  );
}
