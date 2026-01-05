export { default as FilterToolbar } from '../../components/global/FilterToolbar.vue'
export { default as StatsGrid } from '../../components/global/StatsGrid.vue'
export { default as Status } from '../../components/global/Status.vue'
export { default as DialogReject } from '../../components/dialog/reject.vue'
export { default as DialogSuccess } from '../../components/dialog/success.vue'
export { default as OvertimeapproveDialog } from '../../components/overtimeapprove/Dialog.vue'
export { default as OvertimeapproveEmployeeTable } from '../../components/overtimeapprove/EmployeeTable.vue'
export { default as OvertimeapproveFilterToolbar } from '../../components/overtimeapprove/FilterToolbar.vue'
export { default as OvertimeapproveRequestSubTable } from '../../components/overtimeapprove/RequestSubTable.vue'
export { default as OvertimeapproveTrackingDialog } from '../../components/overtimeapprove/TrackingDialog.vue'
export { default as PositionDialogAddPosition } from '../../components/position/DialogAddPosition.vue'
export { default as PositionDialogAddPositionLevel } from '../../components/position/DialogAddPositionLevel.vue'
export { default as PositionDialogEditPosition } from '../../components/position/DialogEditPosition.vue'
export { default as PositionDialogEditPositionLevel } from '../../components/position/DialogEditPositionLevel.vue'
export { default as PositionSecPosition } from '../../components/position/SecPosition.vue'
export { default as PositionSecPositionLevel } from '../../components/position/SecPositionLevel.vue'
export { default as TemplateAvatarUpload } from '../../components/template/AvatarUpload.vue'
export { default as OvertimerequestDialogCancelRequest } from '../../components/overtimerequest/DialogCancelRequest.vue'
export { default as OvertimerequestDialogRequestDetail } from '../../components/overtimerequest/DialogRequestDetail.vue'
export { default as OvertimerequestRequestTable } from '../../components/overtimerequest/RequestTable.vue'
export { default as TimeattendanceDialogOvertimeConfirm } from '../../components/timeattendance/DialogOvertimeConfirm.vue'
export { default as TimeattendanceDialogOvertimeForm } from '../../components/timeattendance/DialogOvertimeForm.vue'
export { default as TimeattendanceDialogOvertimeSuccess } from '../../components/timeattendance/DialogOvertimeSuccess.vue'
export { default as OvertimeOvertimeconditiontabs } from '../../components/overtime/overtimeconditiontabs.vue'
export { default as OvertimeOvertimetypeform } from '../../components/overtime/overtimetypeform.vue'

// nuxt/nuxt.js#8607
function wrapFunctional(options) {
  if (!options || !options.functional) {
    return options
  }

  const propKeys = Array.isArray(options.props) ? options.props : Object.keys(options.props || {})

  return {
    render(h) {
      const attrs = {}
      const props = {}

      for (const key in this.$attrs) {
        if (propKeys.includes(key)) {
          props[key] = this.$attrs[key]
        } else {
          attrs[key] = this.$attrs[key]
        }
      }

      return h(options, {
        on: this.$listeners,
        attrs,
        props,
        scopedSlots: this.$scopedSlots,
      }, this.$slots.default)
    }
  }
}
