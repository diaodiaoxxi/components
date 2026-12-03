<template>
  <a-modal
    :visible="true"
    :title="modalTitle"
    :destroyOnClose="true"
    :maskClosable="false"
    :getContainer="$getContainer"
    :closable="false"
    :width="600"
    @cancel="$emit('colse')"
  >
    <div class="mb16">
      <!-- <a-alert class="mb8" :message="$t('form.uploadFileTip')" type="warning" /> -->
      <LtsUpload
        :defaultFileList="fileList"
        v-bind="uploadProps"
        v-on="uploadListeners"
        @change="fileChange"
        @max-size-exceed="maxSizeExceed"
        @file-type-invalid="fileTypeInvalid"
      />
    </div>

    <template slot="footer">
      <a-button key="back" @click="$emit('close')">
        {{ $t("common.cancel") }}
      </a-button>
      <a-button key="submit" type="primary" @click="confirm">
        {{ $t("common.upload") }}
      </a-button>
    </template>
  </a-modal>
</template>

<script>
import {
  convertFileInfo,
  convertUploadFileToServer,
} from "../utils/uploadFile";

// 附件上传
export default {
  name: "UploaderModal",
  components: {},
  props: {
    value: {
      type: Array,
      default: () => [],
    },
    params: {
      type: Object,
      default: () => {
        return {};
      },
    },
  },
  model: {
    prop: "value",
    event: "change",
  },
  computed: {
    // 弹窗标题（外部传入优先；Vue 2.6 模板不支持 ?. ??，收敛到 computed）
    modalTitle() {
      return this.params?.title ?? this.$t("form.uploadAnnex");
    },
    // 透传给 LtsUpload 的 props / 事件
    uploadProps() {
      return this.params?.upload?.props;
    },
    uploadListeners() {
      return this.params?.upload?.listeners;
    },
  },
  created() {
    const fileList = (this.value || []).concat();
    this.fileList = convertFileInfo({ file: fileList });
  },
  data() {
    return {
      fileList: [],
    };
  },
  methods: {
    async confirm() {
      const checkFasle = this.fileList.some((file) => file?.status !== "done");
      if (checkFasle) {
        await new Promise((resolve, reject) => {
          this.$confirm({
            title: "",
            content: this.$t("form.uploadFileTip"),
            width: 380,
            closable: true,
            maskClosable: true,
            class: "custom-confirm",
            getContainer: this.$getContainer,
            okText: this.$t("common.upload"),
            cancelText: this.$t("common.cancel"),
            icon: () => null,
            onOk: () => {
              resolve();
            },
            onCancel: () => {
              reject(new Error(false));
            },
          });
        });
      }
      this.$emit("change", convertUploadFileToServer(this.fileList));
      this.$emit("close");
    },
    fileChange({ fileList }) {
      console.log("trigger fileChange", fileList);
      this.fileList = fileList;
    },
    maxSizeExceed({ formattedMaxSize }) {
      this.$message.error(
        this.$t("form.uploadMaxSizeTips", { size: formattedMaxSize }),
      );
    },
    fileTypeInvalid(data) {
      this.$message.error(data?.tips);
    },
  },
};
</script>

<style></style>
